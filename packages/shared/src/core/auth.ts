import { APP_CONSTANTS } from '../config'

export function getToken(): string | null {
  try {
    return typeof localStorage !== 'undefined'
      ? localStorage.getItem(APP_CONSTANTS.ACCESS_TOKEN)
      : null
  } catch {
    return null
  }
}

export function setToken(token: string) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(APP_CONSTANTS.ACCESS_TOKEN, token)
    }
  } catch {}
}

export function clearToken() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(APP_CONSTANTS.ACCESS_TOKEN)
    }
  } catch {}
}

export function onTokenChange(handler: (newToken: string | null, oldToken: string | null) => void) {
  try {
    window.addEventListener('storage', (e) => {
      if (e.key !== APP_CONSTANTS.ACCESS_TOKEN) return
      handler(e.newValue, e.oldValue)
    })
  } catch {}
}
