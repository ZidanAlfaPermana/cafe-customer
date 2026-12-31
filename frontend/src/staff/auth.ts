import { api, clearToken, getToken, setToken } from '../api/client'

export async function login(email: string, password: string) {
  const data = await api<{ accessToken: string }>('/login', 'POST', { email, password })
  setToken(data.accessToken)
}

export const isLoggedIn = () => !!getToken()

export function logout() {
  clearToken()
  return fetch('/api/v1/logout', { method: 'POST' })
}