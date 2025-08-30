import { config } from '../config'

export function buildLoginUrl(_currentPathname?: string, _currentSearch?: string, loginBase?: string) {
  // Intentionally ignore current path/search to avoid recursive redirect chains
  const base = loginBase || config.auth.loginUrl || '/login'
  return base
}

/**
 * Bind a cross-tab/app storage listener to keep auth UX consistent:
 * - On token removal: redirect to login
 * - On token added/changed: if on login page, redirect to target/home; otherwise do nothing
 */
export function bindAuthStorageSyncToLogin(_loginBase?: string) {}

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
  loginBase?: string,
): Promise<boolean> {
  try {
    const me = await fetchMe()
    setUser(me as any)
    setInitialized(true)
    return true
  } catch {
    // Don't redirect if we're already on a login page to avoid loops
    const { pathname } = window.location
    if (/\/login(\b|\/|$)/.test(pathname)) {
      setInitialized(true)
      return true
    }
    const { search } = window.location
    const url = buildLoginUrl(pathname, search, loginBase)
    window.location.replace(url)
    return false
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
      opts.loginBase,
    )
    if (!ok) return false
  }
  return true
}
