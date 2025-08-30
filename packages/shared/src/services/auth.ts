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

export async function logout(loginBase?: string) {
  try {
    await httpClient.post(config.auth.endpoints.logout, {})
  } catch {
    // ignore network errors; proceed to redirect
  }
  logoutAndRedirect(loginBase)
}
