import { Link } from 'react-router-dom'
import { logout as apiLogout, config } from '@woat/shared'
import { useAuthStore } from '@/stores/authStore'

export default function Home() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const handleLogout = async () => {
    // 使用共享 cookie 版登出
    await apiLogout();
    // 清理本地状态
    logout();
  }

  return (
    <div style={{ padding: 24 }}>
      <h1>WOAT Portal</h1>
      <p>欢迎来到 Portal 子应用。这里是初始首页。</p>
      {user ? (
        <p style={{ color: '#667085' }}>当前用户：{user.name || user.username}</p>
      ) : null}
      <div style={{ marginTop: 12 }}>
        <button onClick={handleLogout} style={{ padding: '6px 12px' }}>退出登录</button>
      </div>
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
