/**
 * 实时视频监控页面
 * 对应demo项目的 gbs/video 功能
 */

import React, { useState } from 'react'
import { Row, Col, Card, Tree, Input, Button, Flex } from 'antd'
import { VideoCameraOutlined, FolderOutlined, PlayCircleOutlined } from '@ant-design/icons'
import type { TreeDataNode } from 'antd'

const { Search } = Input

const VideoMonitorPage: React.FC = () => {
  const [selectedCamera, setSelectedCamera] = useState<string>('')
  const [playing, setPlaying] = useState(false)

  // 模拟摄像头树形数据
  const cameraTreeData: TreeDataNode[] = [
    {
      title: '区域1',
      key: '0-0',
      icon: <FolderOutlined />,
      children: [
        {
          title: '摄像头001',
          key: '0-0-0',
          icon: <VideoCameraOutlined style={{ color: '#52c41a' }} />,
          isLeaf: true
        },
        {
          title: '摄像头002',
          key: '0-0-1', 
          icon: <VideoCameraOutlined style={{ color: '#ff4d4f' }} />,
          isLeaf: true
        }
      ]
    },
    {
      title: '区域2',
      key: '0-1',
      icon: <FolderOutlined />,
      children: [
        {
          title: '摄像头003',
          key: '0-1-0',
          icon: <VideoCameraOutlined style={{ color: '#52c41a' }} />,
          isLeaf: true
        }
      ]
    }
  ]

  const onCameraSelect = (selectedKeys: React.Key[]) => {
    if (selectedKeys.length > 0) {
      setSelectedCamera(selectedKeys[0] as string)
      setPlaying(true)
    }
  }

  return (
    <div>
      <h1>实时视频监控</h1>
      
      <Row gutter={[16, 16]} style={{ height: 'calc(100vh - 180px)' }}>
        {/* 左侧摄像头树 */}
        <Col xs={24} md={6}>
          <Card 
            title="摄像头列表" 
            style={{ height: '100%' }}
            styles={{ 
              body: { 
                padding: 16, 
                height: 'calc(100% - 57px)', 
                overflow: 'auto' 
              } 
            }}
          >
            <Search 
              placeholder="搜索摄像头"
              style={{ marginBottom: 16 }}
            />
            <Tree
              showIcon
              treeData={cameraTreeData}
              onSelect={onCameraSelect}
              selectedKeys={[selectedCamera]}
            />
          </Card>
        </Col>

        {/* 右侧视频播放区 */}
        <Col xs={24} md={18}>
          <Card 
            title="视频播放"
            style={{ height: '100%' }}
            extra={
              <Flex gap={8}>
                <Button size="small">1路</Button>
                <Button size="small">4路</Button>
                <Button size="small">9路</Button>
                <Button size="small">16路</Button>
              </Flex>
            }
          >
            <div style={{
              height: 'calc(100% - 57px)',
              background: '#000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: 18,
              borderRadius: 6
            }}>
              {selectedCamera ? (
                <div className="text-center">
                  <PlayCircleOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                  <div>播放 {selectedCamera}</div>
                  {playing && <div style={{ fontSize: 14, marginTop: 8 }}>● 正在播放</div>}
                </div>
              ) : (
                <div>请选择摄像头开始播放</div>
              )}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default VideoMonitorPage
