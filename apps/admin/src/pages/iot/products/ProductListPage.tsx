/**
 * 产品管理页面（模块化重构版）
 * 对应demo项目的 iot/product 功能
 */

import React, { useState, useEffect, useMemo } from 'react'
import { SmartCrudPage, AdminPageWrapper, productApi, AssignUserModal } from '@shared'
import { Button, Space, Tag, Divider, App } from 'antd'
import { PlusOutlined, ReloadOutlined, EditOutlined, MoreOutlined, UserOutlined } from '@ant-design/icons'
import type { TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'
import { ProductDetailDrawer, ModelConfigDrawer } from './components'
import type { Product } from './types'
import { PermissionButton } from '@/components/PermissionButton'
import { useAuthStore } from '@/services/store/authStore'
import './style.scss'
import { showErrorMessage } from '@/shared'

// 表格列配置
const columns: TableColumn<Product>[] = [
  {
    key: 'name',
    title: '产品名称',
    dataIndex: 'name',
    render: (text: string) => (
      <span style={{ fontWeight: 500 }}>{text}</span>
    )
  },
  {
    key: 'code',
    title: '产品代码',
    dataIndex: 'code',
    render: (text: string) => (
      <Tag color="blue">{text || '-'}</Tag>
    )
  },
  {
    key: 'status',
    title: '状态',
    dataIndex: 'status',
    align: 'center',
    render: (status: string) => (
      <span className={`status-tag ${status === 'enabled' ? 'enabled' : 'disabled'}`}>
        {status === 'enabled' ? '启用' : '停用'}
      </span>
    )
  },
  {
    key: 'userName',
    title: '所属用户',
    dataIndex: 'userName',
    render: (userName: string, record: Product) => {
      const isSystemDefault = record.createBy === 0 || record.createBy === '0'

      if (isSystemDefault) {
        return <Tag icon={<UserOutlined />}>系统默认</Tag>
      }

      if (userName) {
        return <Tag color="blue" icon={<UserOutlined />}>{userName}</Tag>
      }

      return <span style={{ color: '#999' }}>未分配</span>
    }
  }
]

// 搜索字段配置
const searchFields: SearchFieldConfig[] = [
  {
    name: 'name',
    label: '产品名称',
    type: 'input',
    placeholder: '请输入产品名称'
  },
  {
    name: 'status',
    label: '产品状态',
    type: 'select',
    options: [
      { label: '启用', value: 'enabled' },
      { label: '停用', value: 'disabled' }
    ]
  },
  {
    name: 'deviceTypes',
    label: '绑定设备类型',
    type: 'select',
    mode: 'multiple',
    width: 350,
    options: [
      { label: '网关子设备', value: 'Child' },
      { label: '直连设备', value: 'Direct' },
      { label: '边缘网关设备', value: 'Gateway' }
    ],
    allowClear: true,
    placeholder: '请选择绑定设备类型'
  }
]

// 表单字段配置
const formFields: FormFieldConfig[] = [
  {
    name: 'name',
    label: '产品名称',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入产品名称' }]
  },
  {
    name: 'code',
    label: '产品代码',
    type: 'input',
    required: true,
    disabledOnEdit: true, // 编辑时禁用
    rules: [{ required: true, message: '请输入产品代码' }]
  },
  {
    name: 'remark',
    label: '产品说明',
    type: 'input',
    required: false,
    rules: []
  },
]

export function ProductListPage() {
  const { modal, message } = App.useApp()
  const userRoleIds = useAuthStore(state => state.user?.roleIds)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [modelVisible, setModelVisible] = useState(false)
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [assignUserVisible, setAssignUserVisible] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [triggerCreate, setTriggerCreate] = useState(0)

  // 解决 triggerCreate 在刷新列表后被重复消费导致误打开新增窗口的问题
  useEffect(() => {
    if (triggerCreate === 0) return
    const timer = window.setTimeout(() => setTriggerCreate(0), 0)
    return () => window.clearTimeout(timer)
  }, [triggerCreate])

  const hasGatewayManagePermission = useMemo(() => {
    if (!userRoleIds || !userRoleIds.length) return false
    return userRoleIds.some(id => String(id) === '2')
  }, [userRoleIds])

  const isGatewayProduct = (product?: Product | null) => {
    if (!product) return false
    if (Array.isArray(product.deviceTypes) && product.deviceTypes.length > 0) {
      return product.deviceTypes.includes('Gateway')
    }
    return product.deviceType === 'Gateway'
  }

  const canManageProduct = (product?: Product | null) => {
    if (!product) return true
    return !isGatewayProduct(product) || hasGatewayManagePermission
  }

  // ==================== 产品详情相关 ====================
  
  const handleShowMore = (record: Product) => {
    setSelectedProduct(record)
    setDrawerVisible(true)
  }

  const handleCloseDrawer = () => {
    setDrawerVisible(false)
    setSelectedProduct(null)
  }

  // ==================== 产品操作 ====================

  const handleSwitchStatus = (record: Product) => {
    const newStatus = record.status === 'enabled' ? 'disabled' : 'enabled'
    const action = newStatus === 'enabled' ? '启用' : '停用'
    const isDanger = newStatus === 'disabled'
    
    modal.confirm({
      title: `确认${action}产品`,
      content: `确定要${action}产品"${record.name}"吗？`,
      okText: action,
      okType: isDanger ? 'danger' : 'primary',
      onOk: async () => {
        try {
          await productApi.switchStatus(record.id, newStatus)
          message.success(`${action}成功`)
          
          if (selectedProduct && selectedProduct.id === record.id) {
            setSelectedProduct({ ...selectedProduct, status: newStatus })
          }
          
          setRefreshKey(prev => prev + 1)
        } catch (error) {
          showErrorMessage(message, error, `${action}失败`)
        }
      }
    })
  }

  const handleDelete = async (id: string | number) => {
    try {
      await productApi.delete([id])
      message.success('删除成功')
      setDrawerVisible(false)
      setSelectedProduct(null)
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      showErrorMessage(message, error, '删除失败')
    }
  }

  // ==================== 物模型配置 ====================

  const handleModelConfig = (record: Product) => {
    setSelectedProduct(record)
    setModelVisible(true)
  }

  // ==================== 分配用户 ====================

  const handleAssignUser = (product: Product) => {
    setSelectedProduct(product)
    setAssignUserVisible(true)
  }

  const handleAssignUserSubmit = async (userId: string | number, userAccount: string) => {
    try {
      if (!selectedProduct) return
      
      await productApi.update({
        ...selectedProduct,
        createBy: userId,
        userName: userAccount
      })
      
      message.success('分配用户成功')
      
      setSelectedProduct({
        ...selectedProduct,
        createBy: userId,
        userName: userAccount
      })
      
      setAssignUserVisible(false)
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      showErrorMessage(message, error, '分配用户失败')
    }
  }

  // ==================== 工具栏 ====================

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1)
    message.success('刷新成功')
  }

  const handleCreate = () => {
    setTriggerCreate(prev => prev + 1)
  }

  const headerActions = (
    <Space>
      <PermissionButton
        permission="products:add"
        type="primary"
        icon={<PlusOutlined />}
        onClick={handleCreate}
      >
        新增产品
      </PermissionButton>
      <Button
        icon={<ReloadOutlined />}
        onClick={handleRefresh}
      >
        刷新
      </Button>
    </Space>
  )

  // ==================== 自定义操作列 ====================

  const renderActions = (record: Product, { onEdit }: { onEdit: (record: Product) => void }) => (
    <Space split={<Divider type="vertical" />}>
      {canManageProduct(record) && (
        <PermissionButton
          permission="products:edit"
          type="link"
          size="small"
          icon={<EditOutlined />}
          onClick={() => onEdit(record)}
        >
          编辑
        </PermissionButton>
      )}
      <Button
        type="link"
        size="small"
        icon={<MoreOutlined />}
        onClick={() => handleShowMore(record)}
      >
        更多
      </Button>
    </Space>
  )

  return (
    <AdminPageWrapper 
      title="产品管理" 
      description="管理IoT产品类型、接入协议与设备关联"
      headerActions={headerActions}
    >
      {/* 主列表 */}
      <SmartCrudPage<Product>
        key={refreshKey}
        title=""
        endpoint="/iot/product"
        columns={columns}
        searchFields={searchFields}
        formFields={formFields}
        actionColumnWidth={160}
        renderActions={renderActions}
        triggerCreate={triggerCreate}
        toolbar={false}
        permissions={{
          create: true,
          read: true,
          update: true,
          delete: false,
          export: false,
          import: false
        }}
        api={{
          list: productApi.list,
          create: (data: any) => {
            const createData = {
              ...data,
              deviceType: "Child",
              gatewayId: 11,
              parentId: 61,
              productTypeId: 63,
              protocolId: 13
            }
            return productApi.create(createData)
          },
          update: productApi.update,
          delete: productApi.delete
        }}
      />

      {/* 产品详情抽屉 */}
      <ProductDetailDrawer
        visible={drawerVisible}
        onClose={handleCloseDrawer}
        product={selectedProduct}
        onConfigModel={handleModelConfig}
        onSwitchStatus={handleSwitchStatus}
        onAssignUser={handleAssignUser}
        onDelete={handleDelete}
        canManageActions={canManageProduct(selectedProduct)}
      />

      {/* 物模型配置抽屉 */}
      <ModelConfigDrawer
        visible={modelVisible}
        product={selectedProduct}
        onClose={() => setModelVisible(false)}
      />

      {/* 分配用户弹窗 */}
      <AssignUserModal
        visible={assignUserVisible}
        entity={selectedProduct}
        entityType="产品"
        entityFields={[
          { label: '产品代码', value: selectedProduct?.code }
        ]}
        currentUser={selectedProduct?.userName}
        onOk={handleAssignUserSubmit}
        onCancel={() => setAssignUserVisible(false)}
      />
    </AdminPageWrapper>
  )
}

export default ProductListPage
