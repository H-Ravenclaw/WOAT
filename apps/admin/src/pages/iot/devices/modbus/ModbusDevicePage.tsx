/**
 * Modbus设备管理页面
 */

import React, { useState, useMemo } from 'react'
import { Space, Tag, Button, App } from 'antd'
import { EyeOutlined, UserOutlined } from '@ant-design/icons'
import { deviceApi, AssignUserModal, useProductOptions, useDeviceGroupOptions } from '@shared'
import type { TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'
import { BaseDeviceList, DeviceDetailDrawer, DeviceType } from '../components/DeviceBase'
import { showErrorMessage } from '@/shared'
import type { ModbusDevice } from './types'

const ModbusDevicePage: React.FC = () => {
  const { message } = App.useApp()
  const [detailVisible, setDetailVisible] = useState(false)
  const [selectedDevice, setSelectedDevice] = useState<ModbusDevice | null>(null)
  const [assignUserVisible, setAssignUserVisible] = useState(false)

  // 获取产品选项（Modbus类型）
  const { productOptions, loading: productsLoading } = useProductOptions({ deviceType: 'Gateway' })
  
  // 获取设备分组选项
  const { groupOptions, loading: groupsLoading, reload: refreshGroups } = useDeviceGroupOptions()

  // 表格列配置
  const columns: TableColumn<ModbusDevice>[] = useMemo(() => [
    {
      title: '设备名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
      fixed: 'left'
    },
    {
      title: '设备编号',
      dataIndex: 'deviceSn',
      key: 'deviceSn',
      width: 150
    },
    {
      title: '所属产品',
      dataIndex: 'productName',
      key: 'productName',
      width: 120,
      render: (text: string) => text ? <Tag color="blue">{text}</Tag> : '-'
    },
    {
      title: '所属分组',
      dataIndex: 'deviceGroupName',
      key: 'deviceGroupName',
      width: 120,
      render: (text: string) => text ? <Tag color="cyan">{text}</Tag> : '-'
    },
    {
      title: '所属网关',
      dataIndex: 'pname',
      key: 'pname',
      width: 120,
      render: (text: string) => text ? <Tag color="purple">{text}</Tag> : '-'
    },
    {
      title: '设备状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <span className={`status-tag ${status === 'online' ? 'enabled' : 'disabled'}`}>
          {status === 'online' ? '在线' : '离线'}
        </span>
      )
    },
    {
      title: '上下线时间',
      dataIndex: 'switchTime',
      key: 'switchTime',
      width: 160
    },
    {
      title: '所属用户',
      dataIndex: 'userName',
      key: 'userName',
      width: 120,
      render: (text: string) => text ? <Tag color="blue" icon={<UserOutlined />}>{text}</Tag> : '-'
    },
    {
      title: '操作',
      key: 'action',
      fixed: 'right',
      width: 180,
      render: (_: any, record: ModbusDevice) => (
        <Space size="small">
          <Button 
            type="link" 
            size="small" 
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
        </Space>
      )
    }
  ], [])

  // 搜索字段配置
  const searchFields: SearchFieldConfig[] = useMemo(() => [
    {
      name: 'name',
      label: '设备名称',
      type: 'input',
      placeholder: '请输入设备名称'
    },
    {
      name: 'deviceSn',
      label: '设备编号',
      type: 'input',
      placeholder: '请输入设备编号'
    },
    {
      name: 'productId',
      label: '所属产品',
      type: 'select',
      options: productOptions,
      loading: productsLoading,
      placeholder: '请选择产品'
    },
    {
      name: 'deviceGroupId',
      label: '所属分组',
      type: 'treeSelect',
      options: groupOptions,
      loading: groupsLoading,
      placeholder: '请选择分组'
    },
    {
      name: 'status',
      label: '设备状态',
      type: 'dict',
      dictCode: 'iot_device_status',
      placeholder: '请选择状态'
    }
  ], [productOptions, productsLoading, groupOptions, groupsLoading])

  // 表单字段配置
  const formFields: FormFieldConfig[] = useMemo(() => [
    {
      name: 'name',
      label: '设备名称',
      type: 'input',
      rules: [{ required: true, message: '请输入设备名称' }],
      placeholder: '请输入设备名称'
    },
    {
      name: 'deviceSn',
      label: '设备编号',
      type: 'input',
      rules: [{ required: true, message: '请输入设备编号' }],
      placeholder: '请输入设备编号'
    },
    {
      name: 'productId',
      label: '所属产品',
      type: 'select',
      options: productOptions,
      loading: productsLoading,
      rules: [{ required: true, message: '请选择所属产品' }],
      placeholder: '请选择产品'
    },
    {
      name: 'deviceGroupId',
      label: '所属分组',
      type: 'treeSelect',
      options: groupOptions,
      loading: groupsLoading,
      placeholder: '请选择分组'
    },
    {
      name: 'pid',
      label: '所属网关',
      type: 'select',
      placeholder: '请选择网关（选填）'
      // TODO: 添加网关选项
    },
    {
      name: 'remark',
      label: '备注',
      type: 'textarea',
      placeholder: '请输入备注信息'
    }
  ], [productOptions, productsLoading, groupOptions, groupsLoading])

  // 查看详情
  const handleViewDetail = (device: ModbusDevice) => {
    setSelectedDevice(device)
    setDetailVisible(true)
  }

  // 编辑设备
  const handleEdit = (device: ModbusDevice) => {
    // 通过 SmartCrudPage 的编辑功能处理
    setDetailVisible(false)
  }

  // 分配用户
  const handleAssignUser = (device: ModbusDevice) => {
    setSelectedDevice(device)
    setAssignUserVisible(true)
  }

  // 分配用户提交
  const handleAssignUserSubmit = async (userId: string | number, userAccount: string) => {
    try {
      // TODO: 调用分配用户API
      message.success('分配用户成功')
      setAssignUserVisible(false)
      // 刷新列表
    } catch (error) {
      showErrorMessage(message, error, '分配用户失败')
    }
  }

  // 删除设备
  const handleDelete = async (id: string | number) => {
    try {
      await deviceApi.delete(id)
      message.success('设备删除成功')
      setDetailVisible(false)
      // 刷新列表
    } catch (error) {
      showErrorMessage(message, error, '设备删除失败')
    }
  }

  return (
    <>
      <BaseDeviceList<ModbusDevice>
        deviceType={DeviceType.MODBUS}
        title="Modbus网关设备"
        description="管理Modbus网关下的所有设备"
        api={{
          // ⚠️ 重要：设备管理页面只查询子设备 (deviceType=Child)
          list: (params?: any) => deviceApi.list({ ...params, deviceType: 'Child' }),
          detail: deviceApi.detail,
          create: (data: any) => deviceApi.create({ ...data, deviceType: 'Child' }),
          update: (data: any) => deviceApi.update({ ...data, deviceType: 'Child' }),
          delete: (ids: (string | number)[]) => deviceApi.delete(ids[0])
        }}
        columns={columns}
        searchFields={searchFields}
        formFields={formFields}
      />

      {/* 设备详情抽屉 */}
      <DeviceDetailDrawer<ModbusDevice>
        visible={detailVisible}
        device={selectedDevice}
        deviceType="Modbus"
        title="Modbus设备详情"
        onClose={() => setDetailVisible(false)}
        onEdit={handleEdit}
        onAssignUser={handleAssignUser}
        onDelete={handleDelete}
      />

      {/* 分配用户弹窗 */}
      {selectedDevice && (
        <AssignUserModal
          visible={assignUserVisible}
          entity={selectedDevice}
          entityType="Modbus设备"
          entityFields={[
            { label: '设备编号', value: selectedDevice.deviceSn },
            { label: '所属产品', value: selectedDevice.productName || '-' }
          ]}
          currentUser={selectedDevice.userName}
          onOk={handleAssignUserSubmit}
          onCancel={() => setAssignUserVisible(false)}
        />
      )}
    </>
  )
}

export default ModbusDevicePage

