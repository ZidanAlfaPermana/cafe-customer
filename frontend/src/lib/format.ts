export function formatRupiah(value: number): string {
  return 'Rp ' + value.toLocaleString('id-ID')
}

export function formatLiked(value: number): string {
  return value > 9999 ? '9999+' : value.toString()
}