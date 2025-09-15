import httpClient from '../core/http'
import { config } from '../config'
import { logoutAndRedirect } from '../core/authBootstrap'

export interface LoginPayload {
  username: string
  password: string
  // Optional fields that some apps may include
  code?: string
}

export interface LoginResponse<User = any> {
  token?: string
  user: User
  refreshToken?: string
}

export function login<TUser = any>(payload: LoginPayload) {
  const code = payload.code ?? ''
  const url = `${config.auth.endpoints.login}?code=${encodeURIComponent(code)}`
  return httpClient.post<LoginResponse<TUser>>(url, payload)
}

export function fetchMe<TUser = any>() {
  return httpClient.get<TUser>(config.auth.endpoints.me)
}

export async function logout(loginBase?: string, clearState?: () => void) {
  try {
    await httpClient.get(config.auth.endpoints.logout)
  } catch {
    // ignore network errors; proceed to clear state and redirect
  }
  
  // Clear local authentication state before redirect
  if (clearState) {
    clearState()
  }
  
  logoutAndRedirect(loginBase)
}
