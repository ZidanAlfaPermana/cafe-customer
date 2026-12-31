export const getTableId = () =>
  localStorage.getItem('orderly-table-id') ?? ''

export const getTableCode = () =>
  localStorage.getItem('orderly-table') ?? '-'

export function setTable(id: string, name: string) {
  localStorage.setItem('orderly-table-id', id)
  localStorage.setItem('orderly-table', name.replace('Meja ', ''))
}