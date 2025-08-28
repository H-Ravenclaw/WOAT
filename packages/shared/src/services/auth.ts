import httpClient from '../core/http'
import { config } from '../config'

export interface LoginPayload {
  username: string
  password: string
  // Optional fields that some apps may include
  code?: string
}

export interface LoginResponse<User = any> {
  token: string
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
