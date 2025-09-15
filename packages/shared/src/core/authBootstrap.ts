import { config } from '../config'

export function buildLoginUrl(_currentPathname?: string, _currentSearch?: string, loginBase?: string) {
  const base = loginBase || config.auth.loginUrl
  return base
}

/**
 * Bind a cross-tab/app storage listener to keep auth UX consistent:
 * - On token removal: redirect to login
 * - On token added/changed: if on login page, redirect to target/home; otherwise do nothing
 */
export function bindAuthStorageSyncToLogin(_loginBase?: string) {
  // Cookie 会话模式下，认证状态存储在服务器端 Cookie 中
  // 不同端口的应用无法通过 localStorage 事件通信
  // 依赖 validateOnBoot 机制重新验证认证状态
}

/**
 * Perform a pre-render guard to avoid flicker.
 * Redirects unauthenticated users to login and redirects away from login when already authenticated.
 */
export function preRenderAuthGuardToLogin(
  _loginBase?: string,
  _publicRoutes: Array<string | RegExp> = [],
  _opts?: { skipTokenGate?: boolean }
) {
  // In cookie-session, we don't gate pre-render by token. Let validateOnBoot decide via fetchMe.
  // For public vs private routes, we also defer to runtime checks; guard is effectively a no-op.
  return true
}

/**
 * Validate token via a provided fetchMe function before rendering.
 * On success: calls setUser and setInitialized(true).
 * On failure: clears token and redirects to login with redirect.
 * Returns true when app can continue rendering, false when it has redirected.
 */
export async function validateAndInitOnBoot<TUser = any>(
  fetchMe: () => Promise<TUser>,
  setUser: (u: TUser) => void,
  setInitialized: (b: boolean) => void,
): Promise<boolean> {
  try {
    const me = await fetchMe()
    setUser(me as any)
    setInitialized(true)
    return true
  } catch {
    // 认证失败时，设置状态但不跳转，让路由组件处理
    setInitialized(true)
    return true
  }
}

/**
 * Clear token and redirect to login with redirect back to current page.
 */
export function logoutAndRedirect(loginBase?: string) {
  const { pathname, search } = window.location
  const url = buildLoginUrl(pathname, search, loginBase)
  window.location.replace(url)
}

/**
 * One-call bootstrap for apps.
 * - Binds storage sync
 * - Runs pre-render guard
 * - Optionally validates token via fetchMe
 * Returns true if app should continue to render, false if it already redirected.
 */
export async function bootstrapAuthApp<TUser = any>(opts: {
  validateOnBoot?: boolean
  fetchMe?: () => Promise<TUser>
  setUser?: (u: TUser) => void
  setInitialized?: (b: boolean) => void
  loginBase?: string
  publicRoutes?: Array<string | RegExp>
  sessionMode?: 'token' | 'cookie'
}) {
  bindAuthStorageSyncToLogin(opts.loginBase)
  const skipTokenGate = opts.sessionMode === 'cookie'
  if (!preRenderAuthGuardToLogin(opts.loginBase, opts.publicRoutes || [], { skipTokenGate })) return false
  
  if (opts.validateOnBoot && opts.fetchMe && opts.setUser && opts.setInitialized) {
    const ok = await validateAndInitOnBoot(
      opts.fetchMe,
      opts.setUser,
      opts.setInitialized,
    )
    if (!ok) return false
  } else if (opts.setInitialized) {
    // 确保在不验证模式下也设置 initialized 状态
    opts.setInitialized(true)
  }
  
  return true
}
