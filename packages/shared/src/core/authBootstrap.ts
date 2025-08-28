import { APP_CONSTANTS, config } from '../config'

export function buildLoginUrlWithRedirect(currentPathname: string, currentSearch: string, loginBase?: string) {
  const redirect = encodeURIComponent(currentPathname + currentSearch)
  const base = loginBase || config.auth.loginUrl || '/login'
  return `${base}?redirect=${redirect}`
}

/**
 * Bind a cross-tab/app storage listener to keep auth UX consistent:
 * - On token removal: redirect to login
 * - On token added/changed: if on login page, redirect to target/home; otherwise do nothing
 */
export function bindAuthStorageSyncToLogin(loginBase?: string) {
  try {
    window.addEventListener('storage', (e) => {
      if (e.key !== APP_CONSTANTS.ACCESS_TOKEN) return
      const { pathname, search } = window.location
      if (e.newValue == null) {
        window.location.href = buildLoginUrlWithRedirect(pathname, search, loginBase)
        return
      }
      if (pathname === (loginBase || config.auth.loginUrl || '/login')) {
        const params = new URLSearchParams(search)
        const target = params.get('redirect') || '/'
        window.location.replace(target)
      }
    })
  } catch {}
}

/**
 * Perform a pre-render guard to avoid flicker.
 * Redirects unauthenticated users to login and redirects away from login when already authenticated.
 */
export function preRenderAuthGuardToLogin(loginBase?: string) {
  try {
    const token = localStorage.getItem(APP_CONSTANTS.ACCESS_TOKEN)
    const { pathname, search } = window.location
    const base = loginBase || config.auth.loginUrl || '/login'
    const isLogin = pathname === base
    if (!token && !isLogin) {
      window.location.replace(buildLoginUrlWithRedirect(pathname, search, base))
      return false
    }
    if (token && isLogin) {
      const params = new URLSearchParams(search)
      const target = params.get('redirect') || '/'
      window.location.replace(target)
      return false
    }
  } catch {}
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
  loginBase?: string
): Promise<boolean> {
  try {
    const token = localStorage.getItem(APP_CONSTANTS.ACCESS_TOKEN)
    if (!token) return true
    const me = await fetchMe()
    setUser(me as any)
    setInitialized(true)
    return true
  } catch {
    try { localStorage.removeItem(APP_CONSTANTS.ACCESS_TOKEN) } catch {}
    const { pathname, search } = window.location
    const url = buildLoginUrlWithRedirect(pathname, search, loginBase)
    window.location.replace(url)
    return false
  }
}

/**
 * Clear token and redirect to login with redirect back to current page.
 */
export function logoutAndRedirect(loginBase?: string) {
  try { localStorage.removeItem(APP_CONSTANTS.ACCESS_TOKEN) } catch {}
  const { pathname, search } = window.location
  const url = buildLoginUrlWithRedirect(pathname, search, loginBase)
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
}) {
  bindAuthStorageSyncToLogin(opts.loginBase)
  if (!preRenderAuthGuardToLogin(opts.loginBase)) return false
  if (opts.validateOnBoot && opts.fetchMe && opts.setUser && opts.setInitialized) {
    const ok = await validateAndInitOnBoot(opts.fetchMe, opts.setUser, opts.setInitialized, opts.loginBase)
    if (!ok) return false
  }
  return true
}
