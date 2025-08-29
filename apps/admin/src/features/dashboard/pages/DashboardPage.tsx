import { Row, Col, Card, Statistic, Table, Tag, Button } from 'antd'
import { 
  ApiOutlined, 
  CheckCircleOutlined, 
  ExclamationCircleOutlined,
  CloseCircleOutlined 
} from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { iotService } from '@/services/iotService'
import { DeviceChart } from '@/components/charts/DeviceChart'
import styles from './DashboardPage.module.scss'
import { RequirePermission } from '@/components/common/RequirePermission'

export default function DashboardPage() {
  // Fetch device statistics (demo-real API)
  const { data: stats } = useQuery({
    queryKey: ['deviceStats:numCount'],
    queryFn: () => iotService.index.getNumCount(),
    select: (res: any) => {
      // demo接口返回字段: deviceNum, onlineNum, ...
      const d = (res as any) || {}
      const total = d.deviceNum ?? 0
      const online = d.onlineNum ?? 0
      const offline = Math.max(0, total - online)
      return {
        total,
        online,
        offline,
        error: d.errorNum ?? 0,
        maintenance: d.maintenanceNum ?? 0,
      }
    },
  })

  // Fetch recent devices (demo-real API)
  const { data: devicesData } = useQuery({
    queryKey: ['iot:device:listByTenant', { limit: 5 }],
    queryFn: () => iotService.device.getListByTenantId(),
    select: (res: any) => {
      const arr = Array.isArray(res) ? res : (res?.items || [])
      // Map to table-friendly shape; tolerate missing fields
      const items = arr.slice(0, 5).map((it: any, idx: number) => ({
        id: it.id ?? it.deviceId ?? String(idx),
        name: it.name ?? it.deviceName ?? '-',
        type: it.type ?? it.deviceType ?? '-',
        status: it.status ?? (it.online ? 'online' : 'offline'),
        location: it.location ?? '-',
        lastHeartbeat: it.lastHeartbeat ?? it.heartbeatTime ?? it.updateTime ?? '',
      }))
      return { items }
    },
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'success'
      case 'offline':
        return 'default'
      case 'error':
        return 'error'
      case 'maintenance':
        return 'warning'
      default:
        return 'default'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online':
        return '在线'
      case 'offline':
        return '离线'
      case 'error':
        return '故障'
      case 'maintenance':
        return '维护中'
      default:
        return status
    }
  }

  const columns = [
    {
      title: '设备名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '设备类型',
      dataIndex: 'type',
      key: 'type',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      ),
    },
    {
      title: '位置',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: '最后心跳',
      dataIndex: 'lastHeartbeat',
      key: 'lastHeartbeat',
      render: (date: string) => date ? new Date(date).toLocaleString() : '-',
    },
  ]

  return (
    <div className={styles.dashboard}>
      <h1>仪表板</h1>
      
      {/* Statistics Cards */}
      <Row gutter={[16, 16]} className={styles.statsRow}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="设备总数"
              value={stats?.total || 0}
              prefix={<ApiOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="在线设备"
              value={stats?.online || 0}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="离线设备"
              value={stats?.offline || 0}
              prefix={<ExclamationCircleOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="故障设备"
              value={stats?.error || 0}
              prefix={<CloseCircleOutlined />}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} className={styles.contentRow}>
        {/* Device Status Chart */}
        <Col xs={24} lg={12}>
          <Card title="设备状态分布" className={styles.chartCard}>
            <DeviceChart data={stats || undefined} />
          </Card>
        </Col>

        {/* Recent Devices */}
        <Col xs={24} lg={12}>
          <Card title="最近设备" className={styles.tableCard}>
            <Table
              columns={columns}
              dataSource={devicesData?.items || []}
              pagination={false}
              size="small"
              rowKey="id"
            />
          </Card>
        </Col>
      </Row>

      {/* Permission demo */}
      <Row gutter={[16, 16]} className={styles.contentRow}>
        <Col xs={24}>
          <Card title="权限示例" extra={<span style={{ color: '#999' }}>仅做演示，可删除</span>}>
            <div style={{ display: 'flex', gap: 12 }}>
              <RequirePermission anyOf={["dashboard:export"]} fallback={<Button disabled>导出（无权限）</Button>}>
                <Button type="primary">导出（有权限）</Button>
              </RequirePermission>
              <RequirePermission allOf={["device:view", "device:edit"]} fallback={<Tag>缺少 device:view 或 device:edit</Tag>}>
                <Tag color="green">满足 device:view 和 device:edit</Tag>
              </RequirePermission>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}
