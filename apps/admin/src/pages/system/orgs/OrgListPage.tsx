/**
 * 组织管理页面
 * 对应demo项目的 core/org 功能
 * 实现机构的树形结构管理、上下级关系维护
 */

import React, { useCallback, useMemo, useRef, useState } from 'react'
import { SmartCrudPage, AdminPageWrapper, orgApi, AssignUserModal } from '@shared'
import { Button, Space, Tag, TreeSelect, message, Tree, Card, Popconfirm, Divider, Input } from 'antd'
import { 
  EditOutlined, 
  DeleteOutlined, 
  ApartmentOutlined, 
  TeamOutlined,
  PlusOutlined,
  ReloadOutlined,
  UserOutlined
} from '@ant-design/icons'
import type { BaseEntity, TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'
import type { DataNode } from 'antd/es/tree'
import type { FormInstance } from 'antd/es/form'
import { PermissionButton } from '@/components/PermissionButton'
import { showErrorMessage } from '@/shared'

interface Organization extends BaseEntity {
  name: string
  code: string
  leader?: string
  phone?: string
  email?: string
  sort?: number
  pid?: string
  parentName?: string
  children?: Organization[]
  status: 'enabled' | 'disabled'
  createTime?: string
  remark?: string
}

// 递归统计所有下级机构数量
const countAllChildren = (org: Organization): number => {
  if (!org.children || org.children.length === 0) {
    return 0
  }
  let count = org.children.length
  org.children.forEach(child => {
    count += countAllChildren(child)
  })
  return count
}

const columns: TableColumn<Organization>[] = [
  {
    key: 'name',
    title: '机构名称',
    dataIndex: 'name',
    align: 'left',
    render: (text, record) => {
      const totalChildren = countAllChildren(record)
      return (
        <Space>
          <ApartmentOutlined />
          <span>{text}</span>
          {totalChildren > 0 && (
            <Tag color="blue">{totalChildren} 个下级</Tag>
          )}
        </Space>
      )
    }
  },
  {
    key: 'leader',
    title: '负责人',
    dataIndex: 'leader',
    render: (text) => text || '-'
  },
  {
    key: 'phone',
    title: '联系电话',
    dataIndex: 'phone',
    render: (text) => text || '-'
  },
  {
    key: 'sort',
    title: '排序',
    dataIndex: 'sort'
  },
]

const searchFields: SearchFieldConfig[] = [
  {
    name: 'name',
    label: '机构名称',
    type: 'input'
  },
  {
    name: 'status',
    label: '状态',
    type: 'select',
    options: [
      { label: '启用', value: 'enabled' },
      { label: '禁用', value: 'disabled' }
    ]
  }
]

const getFormFields = (
  treeData: any[],
  leaderFieldRenderer: (form: FormInstance) => React.ReactNode
): FormFieldConfig[] => [
  {
    name: 'pid',
    label: '上级机构',
    type: 'treeSelect',
    placeholder: '请选择上级机构（留空为顶级机构）',
    treeData: treeData,
    labelField: 'name',
    valueField: 'id'
  },
  {
    name: 'name',
    label: '机构名称',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入机构名称' }]
  },
  {
    name: 'leader',
    label: '负责人',
    type: 'custom',
    render: (_field, form) => leaderFieldRenderer(form)
  },
  {
    name: 'phone',
    label: '联系电话',
    type: 'input',
    rules: [{ pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' }]
  },
  {
    name: 'sort',
    label: '显示排序',
    type: 'number',
    placeholder: '请输入排序号'
  },
  {
    name: 'remark',
    label: '备注',
    type: 'textarea',
    placeholder: '请输入备注信息',
    rules: [{ max: 256, message: '备注不能超过256个字符' }]
  }
]

const OrgListPage: React.FC = () => {
  const [orgTree, setOrgTree] = useState<DataNode[]>([])
  const [orgRawData, setOrgRawData] = useState<Organization[]>([])
  const [tableData, setTableData] = useState<Organization[]>([])
  const [treeViewVisible, setTreeViewVisible] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [addChildParentId, setAddChildParentId] = useState<string | number | null>(null)
  const [createTrigger, setCreateTrigger] = useState(0)
  const [leaderModalVisible, setLeaderModalVisible] = useState(false)
  const leaderFormRef = useRef<FormInstance | null>(null)
  const [leaderModalEntity, setLeaderModalEntity] = useState<{ id: string | number | 'new'; name?: string } | null>(null)

  // 转换机构数据为Tree组件需要的格式
  const convertToTreeData = (data: any[]): DataNode[] => {
    return data.map(item => ({
      title: (
        <Space>
          <span>{item.name}</span>
          <Tag color={item.status === 'enabled' ? 'success' : 'error'} style={{ fontSize: 12 }}>
            {item.status === 'enabled' ? '启用' : '禁用'}
          </Tag>
        </Space>
      ),
      key: item.id || item.key,
      children: item.children ? convertToTreeData(item.children) : undefined
    }))
  }

  // 递归收集机构及其所有子机构的ID
  const collectOrgIds = (org: Organization): (string | number)[] => {
    const ids: (string | number)[] = [org.id]
    if (org.children && org.children.length > 0) {
      org.children.forEach(child => {
        ids.push(...collectOrgIds(child))
      })
    }
    return ids
  }

  // 从树形数据中查找机构
  const findOrgInTree = (data: Organization[], id: string | number): Organization | null => {
    for (const org of data) {
      if (org.id === id) {
        return org
      }
      if (org.children) {
        const found = findOrgInTree(org.children, id)
        if (found) return found
      }
    }
    return null
  }

  // 添加子机构
  const handleAddChild = (record: Organization) => {
    // 设置父机构ID
    setAddChildParentId(record.id)
    // 触发新增
    setCreateTrigger(prev => prev + 1)
  }

  // 删除机构
  const handleDelete = async (id: string | number) => {
    try {
      // 从原始数据中查找该机构
      const org = findOrgInTree(orgRawData, id)
      if (!org) {
        showErrorMessage(message, null, '未找到该机构')
        return
      }
      
      // 收集该机构及所有子机构的ID
      const idsToDelete = collectOrgIds(org)
      
      // 发送删除请求
      await orgApi.delete(idsToDelete)
      message.success(`删除成功，共删除 ${idsToDelete.length} 个机构`)
      // 触发 SmartCrudPage 刷新
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      showErrorMessage(message, error, '删除失败')
    }
  }

  // 自定义操作按钮，包括默认的编辑删除和额外功能
  const renderActions = (record: Organization, actions: any) => {
    // 计算该机构包含的子机构数量
    const totalCount = collectOrgIds(record).length
    const hasChildren = totalCount > 1
    
    return (
      <Space size="small" split={<Divider type="vertical" />}>
        <PermissionButton
          permission="orgs:edit"
          type="link"
          size="small"
          icon={<EditOutlined />}
          onClick={() => actions.onEdit(record)}
        >
          编辑
        </PermissionButton>
        <Button
          type="link"
          size="small"
          onClick={() => handleAddChild(record)}
        >
          添加子机构
        </Button>
        <Popconfirm
          title={hasChildren ? `确定要删除这个机构吗？\n将同时删除 ${totalCount - 1} 个子机构，共 ${totalCount} 个机构` : "确定要删除这个机构吗？"}
          onConfirm={() => handleDelete(record.id)}
          okText="确定"
          cancelText="取消"
        >
          <Button
            type="default"
            size="small"
            danger
            icon={<DeleteOutlined />}
          />
        </Popconfirm>
      </Space>
    )
  }

  const handleOpenLeaderModal = useCallback((form: FormInstance) => {
    leaderFormRef.current = form
    const values = form.getFieldsValue()
    setLeaderModalEntity({
      id: values.id || 'new',
      name: values.name || '机构',
    })
    setLeaderModalVisible(true)
  }, [])

  const leaderFieldRenderer = useCallback((form: FormInstance) => {
    const leaderValue = form.getFieldValue('leader')
    return (
      <Space.Compact style={{ width: '100%' }}>
        <Input
          readOnly
          placeholder="请选择负责人"
          value={leaderValue}
          onClick={() => handleOpenLeaderModal(form)}
        />
        <Button type="primary" icon={<UserOutlined />} onClick={() => handleOpenLeaderModal(form)}>
          选择
        </Button>
        {leaderValue ? (
          <Button
            onClick={() => {
              form.setFieldsValue({ leader: undefined })
            }}
          >
            清除
          </Button>
        ) : null}
      </Space.Compact>
    )
  }, [handleOpenLeaderModal])

  const formFields = useMemo(
    () => getFormFields(orgRawData, leaderFieldRenderer),
    [orgRawData, leaderFieldRenderer]
  )

  const handleLeaderAssign = useCallback((userId: string | number, userAccount: string) => {
    if (leaderFormRef.current) {
      leaderFormRef.current.setFieldsValue({ leader: userAccount })
    }
    setLeaderModalVisible(false)
  }, [])

  // 刷新列表
  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1)
    message.success('刷新成功')
  }

  // 打开新增弹窗
  const handleCreate = () => {
    // 清除父机构ID（新增顶级机构）
    setAddChildParentId(null)
    // 触发新增
    setCreateTrigger(prev => prev + 1)
  }

  const headerActions = (
    <Space>
      <PermissionButton
        permission="orgs:add"
        type="primary"
        icon={<PlusOutlined />}
        onClick={handleCreate}
      >
        新增机构
      </PermissionButton>
      <Button
        icon={<ReloadOutlined />}
        onClick={handleRefresh}
      >
        刷新
      </Button>
    </Space>
  )

  return (
    <AdminPageWrapper 
      title="机构管理" 
      description="企业组织架构与层级管理控制台"
      headerActions={headerActions}
    >

      {/* 机构树视图 */}
      {treeViewVisible && (
        <Card style={{ marginBottom: 16 }}>
          <Tree
            treeData={orgTree}
            defaultExpandAll
            showLine={{ showLeafIcon: false }}
            showIcon
          />
        </Card>
      )}

      {/* 表格视图 */}
      <SmartCrudPage<Organization>
        key={refreshKey}
        title=""
        endpoint="/core/org"
        columns={columns}
        searchFields={searchFields}
        formFields={formFields}
        initialValues={addChildParentId ? { pid: addChildParentId } : undefined}
        onModalClose={() => {
          setAddChildParentId(null)
          setCreateTrigger(0)
        }}
        triggerCreate={createTrigger}
        renderActions={renderActions}
        actionColumnWidth={280}
        toolbar={false}
        crudOptions={{
          // 方案2：直接使用函数式 API
          api: {
            list: orgApi.tree,  // 直接传入 API 函数
            create: (data: any) => orgApi.create({
              ...data,
              pid: data?.pid ?? 0,
            })
          },
          buildParams: () => ({}),  // tree 接口不需要分页参数
          transformResponse: {
            list: (data: any) => {
              // 解析响应数据
              const orgData = Array.isArray(data) ? data : (data.data || [])
              // 同步更新本地状态
              setOrgRawData(orgData)
              setTableData(orgData)
              const treeData = convertToTreeData(orgData)
              setOrgTree(treeData)
              // 返回格式化的数据
              return { records: orgData, total: orgData.length }
            }
          }
        }}
        permissions={{
          create: true,   // 保留新增功能
          read: true,
          update: false,  // 使用自定义编辑
          delete: false   // 使用自定义删除
        }}
      />

      <AssignUserModal
        visible={leaderModalVisible}
        entity={leaderModalEntity ? { id: leaderModalEntity.id, name: leaderModalEntity.name || '机构' } : null}
        entityType="机构"
        entityFields={leaderModalEntity ? [{ label: '机构名称', value: leaderModalEntity.name || '-' }] : []}
        currentUser={leaderFormRef.current?.getFieldValue('leader')}
        onOk={handleLeaderAssign}
        onCancel={() => setLeaderModalVisible(false)}
      />
    </AdminPageWrapper>
  )
}

export default OrgListPage
