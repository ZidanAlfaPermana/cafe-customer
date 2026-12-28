// Login tiruan. Belum aman; nanti diganti API Zidan.
const KEY = 'orderly-staff'

export function login(email: string, password: string) {
  const ok = email === 'staff@skyview.test' && password === 'demo123'
  if (ok) sessionStorage.setItem(KEY, '1')
  return ok
}
export const isLoggedIn = () => sessionStorage.getItem(KEY) === '1'
export const logout = () => sessionStorage.removeItem(KEY)