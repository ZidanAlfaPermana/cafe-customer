const BASE = '/api/v1'
const TOKEN = 'orderly-token'

export class ApiError extends Error {
  status: number

  constructor(
    message: string,
    status: number,
  ) {
    super(message)
    this.status = status
  }
}

async function send(
  url: string,
  init: RequestInit,
) {
  try {
    return await fetch(url, init)
  } catch {
    throw new ApiError(
      'Tidak bisa terhubung ke server. '
      + 'Pastikan backend sedang berjalan.',
      0,
    )
  }
}

export const setToken = (t: string) =>
  sessionStorage.setItem(TOKEN, t)

export const getToken = () =>
  sessionStorage.getItem(TOKEN)

export const clearToken = () =>
  sessionStorage.removeItem(TOKEN)

export async function api<T>(
  path: string,
  method = 'GET',
  body?: unknown,
  retry = true,
): Promise<T> {
  const token = getToken()
  const isFormData = body instanceof FormData

  const res = await send(
    BASE + path,
    {
      method,
      headers: {
        ...(!isFormData && body
          ? {
              'Content-Type': 'application/json',
            }
          : {}),
        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
      },
      body: body
        ? isFormData
          ? body
          : JSON.stringify(body)
        : undefined,
    },
  )

  if (
    res.status === 401 &&
    token &&
    retry
  ) {
    const refreshResponse = await send(
      `${BASE}/refresh`,
      {
        method: 'POST',
      },
    )

    if (refreshResponse.ok) {
      const refreshJson =
        await refreshResponse.json()

      const accessToken =
        refreshJson?.data?.accessToken

      if (accessToken) {
        setToken(accessToken)

        return api<T>(
          path,
          method,
          body,
          false,
        )
      }
    }

    clearToken()
  }

  if (res.status === 204) {
    return undefined as T
  }

  const json = await res
    .json()
    .catch(() => null)

  if (!res.ok) {
    const message =
      res.status >= 500
        ? 'Server sedang bermasalah. '
          + 'Coba beberapa saat lagi.'
        : res.status === 429
          ? 'Terlalu banyak percobaan. '
            + 'Tunggu sebentar.'
          : (
              json?.errors?.[0]?.pesan ??
              json?.pesan ??
              'Permintaan gagal.'
            )

    throw new ApiError(
      message,
      res.status,
    )
  }

  if (!json || !('data' in json)) {
    throw new ApiError(
      'Format response server tidak valid.',
      res.status,
    )
  }

  return json.data as T
}