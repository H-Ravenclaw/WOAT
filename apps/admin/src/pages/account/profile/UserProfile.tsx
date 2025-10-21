/**
 * 个人信息页面
 * 参照 demo 项目的 UserProfile.vue 实现
 */

import React, { useState } from 'react'
import { AdminPageWrapper, userApi } from '@shared'
import { useAuthStore } from '@/services/store/authStore'
import { 
  Row, 
  Col, 
  Card, 
  Avatar, 
  Form, 
  Input, 
  Radio, 
  Button, 
  message,
  Descriptions,
  Space,
  Tag
} from 'antd'
import { 
  UserOutlined, 
  PhoneOutlined, 
  MailOutlined,
  TeamOutlined,
  HomeOutlined,
  SaveOutlined
} from '@ant-design/icons'
import './style.scss'

const UserProfile: React.FC = () => {
  const { user, refreshUserInfo } = useAuthStore()
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [validating, setValidating] = useState<Record<string, boolean>>({})

  // 初始化表单数据
  React.useEffect(() => {
    if (user) {
      form.setFieldsValue({
        account: user.account || user.username,
        name: user.name,
        phone: user.phone,
        email: user.email,
        sex: user.sex,
        remark: user.remark
      })
    }
  }, [user, form])

  // 单个字段失焦时自动保存
  const handleFieldBlur = async (fieldName: string) => {
    try {
      setValidating({ ...validating, [fieldName]: true })
      const values = form.getFieldsValue()
      await userApi.updateProfile({
        ...values,
        id: user?.id
      })
      message.success(`${getFieldLabel(fieldName)}更新成功`)
      await refreshUserInfo()
    } catch (error) {
      message.error(`${getFieldLabel(fieldName)}更新失败`)
    } finally {
      setValidating({ ...validating, [fieldName]: false })
    }
  }

  // 获取字段标签
  const getFieldLabel = (fieldName: string): string => {
    const labels: Record<string, string> = {
      name: '昵称',
      phone: '手机',
      email: '邮箱',
      sex: '性别',
      remark: '个人简介'
    }
    return labels[fieldName] || fieldName
  }

  // 提交表单
  const handleSubmit = async () => {
    try {
      setLoading(true)
      const values = await form.validateFields()
      await userApi.updateProfile({
        ...values,
        id: user?.id
      })
      message.success('个人信息更新成功')
      await refreshUserInfo()
    } catch (error) {
      console.error('更新失败:', error)
      message.error('个人信息更新失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AdminPageWrapper
      title="个人信息"
      description="查看和编辑个人资料"
    >
      <Row gutter={24} className="user-profile">
        {/* 左侧：用户头像和基本信息 */}
        <Col xs={24} md={8} lg={6}>
          <Card className="profile-card">
            <div className="profile-avatar">
              <Avatar size={160} icon={<UserOutlined />} src={user?.avatar} />
              <h2 className="user-name">{user?.name}</h2>
              <p className="user-desc">{user?.remark || '暂无个人简介'}</p>
            </div>
            
            <Descriptions column={1} className="profile-info">
              <Descriptions.Item>
                <Space>
                  <TeamOutlined />
                  <span>{user?.orgName || '未分配机构'}</span>
                </Space>
              </Descriptions.Item>
              <Descriptions.Item>
                <Space>
                  <HomeOutlined />
                  <span>{user?.postName || '未分配岗位'}</span>
                </Space>
              </Descriptions.Item>
              <Descriptions.Item>
                <Space>
                  <PhoneOutlined />
                  <span>{user?.phone || '未设置'}</span>
                </Space>
              </Descriptions.Item>
              <Descriptions.Item>
                <Space>
                  <MailOutlined />
                  <span>{user?.email || '未设置'}</span>
                </Space>
              </Descriptions.Item>
            </Descriptions>

            <div className="profile-tags">
              {user?.roleNames && (
                <Space wrap>
                  {user.roleNames.split(',').map((role, index) => (
                    <Tag key={index} color="blue">{role}</Tag>
                  ))}
                </Space>
              )}
            </div>
          </Card>
        </Col>

        {/* 右侧：编辑表单 */}
        <Col xs={24} md={16} lg={18}>
          <Card title="基本信息" className="edit-card">
            <Form
              form={form}
              layout="horizontal"
              labelCol={{ span: 4 }}
              wrapperCol={{ span: 16 }}
              onFinish={handleSubmit}
            >
              <Form.Item label="账号">
                <span className="form-text">{user?.account || user?.username}</span>
              </Form.Item>

              <Form.Item
                label="昵称"
                name="name"
                rules={[
                  { required: true, message: '请输入昵称' },
                  { max: 50, message: '昵称不能超过50个字符' }
                ]}
                validateStatus={validating.name ? 'validating' : undefined}
                hasFeedback={validating.name}
              >
                <Input 
                  placeholder="请输入昵称" 
                  onBlur={() => handleFieldBlur('name')}
                />
              </Form.Item>

              <Form.Item
                label="手机"
                name="phone"
                rules={[
                  { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' }
                ]}
                validateStatus={validating.phone ? 'validating' : undefined}
                hasFeedback={validating.phone}
              >
                <Input 
                  placeholder="请输入手机号" 
                  onBlur={() => handleFieldBlur('phone')}
                />
              </Form.Item>

              <Form.Item
                label="邮箱"
                name="email"
                rules={[
                  { type: 'email', message: '请输入有效的邮箱地址' }
                ]}
                validateStatus={validating.email ? 'validating' : undefined}
                hasFeedback={validating.email}
              >
                <Input 
                  placeholder="请输入邮箱" 
                  onBlur={() => handleFieldBlur('email')}
                />
              </Form.Item>

              <Form.Item
                label="性别"
                name="sex"
                validateStatus={validating.sex ? 'validating' : undefined}
              >
                <Radio.Group onChange={() => handleFieldBlur('sex')}>
                  <Radio value="1">男</Radio>
                  <Radio value="2">女</Radio>
                  <Radio value="3">保密</Radio>
                </Radio.Group>
              </Form.Item>

              <Form.Item
                label="个人简介"
                name="remark"
                rules={[
                  { max: 256, message: '个人简介不能超过256个字符' }
                ]}
                validateStatus={validating.remark ? 'validating' : undefined}
                hasFeedback={validating.remark}
              >
                <Input.TextArea 
                  rows={4} 
                  placeholder="请输入个人简介"
                  onBlur={() => handleFieldBlur('remark')}
                />
              </Form.Item>

              <Form.Item wrapperCol={{ offset: 4, span: 16 }}>
                <Space>
                  <Button 
                    type="primary" 
                    htmlType="submit" 
                    loading={loading}
                    icon={<SaveOutlined />}
                  >
                    保存所有修改
                  </Button>
                  <Button onClick={() => form.resetFields()}>
                    重置
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </Col>
      </Row>
    </AdminPageWrapper>
  )
}

export default UserProfile
