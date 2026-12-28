const KEY = 'orderly-table'

export const getTableCode = () => localStorage.getItem(KEY) ?? '12' // 12 = cadangan untuk demo
export const setTableCode = (code: string) => localStorage.setItem(KEY, code)