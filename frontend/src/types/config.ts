import type { PickupMethod } from './order'

// Konfigurasi cafe dari server. Cafe bisa mengaktifkan satu atau dua metode.
export interface CafeConfig {
  cafeName: string
  pickupMethods: PickupMethod[]
}