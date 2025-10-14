/**
 * 数据流动效果组件
 * 展示数据在系统中的实时流动
 */

import React, { useEffect, useState } from 'react'
import './DataFlow.scss'

interface FlowNode {
  id: string
  label: string
  type: 'source' | 'processor' | 'destination'
  x: number
  y: number
}

interface FlowConnection {
  from: string
  to: string
  active: boolean
}

const DataFlow: React.FC = () => {
  const [activeConnections, setActiveConnections] = useState<Set<string>>(new Set())

  const nodes: FlowNode[] = [
    { id: 'source1', label: '数据采集', type: 'source', x: 10, y: 20 },
    { id: 'source2', label: 'IoT 设备', type: 'source', x: 10, y: 60 },
    { id: 'processor1', label: '数据处理', type: 'processor', x: 50, y: 30 },
    { id: 'processor2', label: 'AI 分析', type: 'processor', x: 50, y: 70 },
    { id: 'dest1', label: '实时监控', type: 'destination', x: 90, y: 20 },
    { id: 'dest2', label: '存储中心', type: 'destination', x: 90, y: 50 },
    { id: 'dest3', label: '告警系统', type: 'destination', x: 90, y: 80 }
  ]

  const connections: FlowConnection[] = [
    { from: 'source1', to: 'processor1', active: false },
    { from: 'source2', to: 'processor1', active: false },
    { from: 'source2', to: 'processor2', active: false },
    { from: 'processor1', to: 'dest1', active: false },
    { from: 'processor1', to: 'dest2', active: false },
    { from: 'processor2', to: 'dest2', active: false },
    { from: 'processor2', to: 'dest3', active: false }
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      const activeCount = Math.floor(Math.random() * 4) + 2
      const shuffled = [...connections].sort(() => 0.5 - Math.random())
      const selected = shuffled.slice(0, activeCount)
      setActiveConnections(new Set(selected.map(conn => `${conn.from}-${conn.to}`)))
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  const getNodeColor = (type: FlowNode['type']) => {
    switch (type) {
      case 'source': return '#00ff88'
      case 'processor': return '#00d4ff'
      case 'destination': return '#ff6b00'
      default: return '#ffffff'
    }
  }

  const getNodeFromPosition = (nodeId: string) => {
    return nodes.find(n => n.id === nodeId)
  }

  return (
    <div className="data-flow">
      <div className="flow-title">
        <h4>数据流向图</h4>
        <div className="flow-legend">
          <div className="legend-item">
            <div className="legend-dot source" />
            <span>数据源</span>
          </div>
          <div className="legend-item">
            <div className="legend-dot processor" />
            <span>处理器</span>
          </div>
          <div className="legend-item">
            <div className="legend-dot destination" />
            <span>目标</span>
          </div>
        </div>
      </div>

      <div className="flow-container">
        <svg className="flow-svg" viewBox="0 0 100 100">
          {/* 连接线 */}
          {connections.map(conn => {
            const fromNode = getNodeFromPosition(conn.from)
            const toNode = getNodeFromPosition(conn.to)
            if (!fromNode || !toNode) return null

            const isActive = activeConnections.has(`${conn.from}-${conn.to}`)
            
            return (
              <g key={`${conn.from}-${conn.to}`}>
                <line
                  x1={fromNode.x}
                  y1={fromNode.y}
                  x2={toNode.x}
                  y2={toNode.y}
                  className={`flow-line ${isActive ? 'active' : ''}`}
                  stroke="rgba(255, 255, 255, 0.2)"
                  strokeWidth="0.5"
                />
                {isActive && (
                  <>
                    <line
                      x1={fromNode.x}
                      y1={fromNode.y}
                      x2={toNode.x}
                      y2={toNode.y}
                      className="flow-line-glow"
                      stroke="#00d4ff"
                      strokeWidth="1"
                      opacity="0.6"
                    />
                    <circle
                      className="flow-particle"
                      r="0.8"
                      fill="#00d4ff"
                    >
                      <animateMotion
                        dur="2s"
                        repeatCount="indefinite"
                        path={`M ${fromNode.x} ${fromNode.y} L ${toNode.x} ${toNode.y}`}
                      />
                    </circle>
                  </>
                )}
              </g>
            )
          })}

          {/* 节点 */}
          {nodes.map(node => (
            <g key={node.id} className={`flow-node ${node.type}`}>
              <circle
                cx={node.x}
                cy={node.y}
                r="2"
                fill={getNodeColor(node.type)}
                className="node-circle"
              />
              <circle
                cx={node.x}
                cy={node.y}
                r="3"
                fill="none"
                stroke={getNodeColor(node.type)}
                strokeWidth="0.5"
                opacity="0.3"
                className="node-ring"
              />
              <text
                x={node.x}
                y={node.y - 4}
                className="node-label"
                textAnchor="middle"
                fontSize="2"
                fill="rgba(255, 255, 255, 0.8)"
              >
                {node.label}
              </text>
            </g>
          ))}
        </svg>

        {/* 实时统计 */}
        <div className="flow-stats">
          <div className="stat-item">
            <span className="stat-value">{activeConnections.size}</span>
            <span className="stat-label">活跃连接</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{nodes.filter(n => n.type === 'source').length}</span>
            <span className="stat-label">数据源</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{Math.floor(Math.random() * 1000) + 500}</span>
            <span className="stat-label">QPS</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DataFlow
