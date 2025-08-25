import React from 'react'
import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div style={{ padding: 24 }}>
      <h1>WOAT Portal</h1>
      <p>欢迎来到 Portal 子应用。这里是初始首页。</p>
      <nav style={{ marginTop: 16 }}>
        <Link to="/">首页</Link>
        <span style={{ margin: '0 8px' }}>|</span>
        <Link to="/r3f">R3F + GLSL 示例</Link>
        <span style={{ margin: '0 8px' }}>|</span>
        <Link to="/wave">Wave Scene</Link>
        <span style={{ margin: '0 8px' }}>|</span>
        <Link to="/not-exist">前往 404 示例</Link>
      </nav>
    </div>
  )
}
