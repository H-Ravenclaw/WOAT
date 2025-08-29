// Cookie 会话模式下，这些方法全部为兼容性无操作或返回 null
export function getToken(): string | null {
  return null
}

export function setToken(_token: string) {
  // no-op
}

export function clearToken() {
  // no-op
}

export function onTokenChange(_handler: (newToken: string | null, oldToken: string | null) => void) {
  // no-op
}
