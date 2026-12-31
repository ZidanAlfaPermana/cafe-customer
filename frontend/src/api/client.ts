const BASE = '/api/v1'
const TOKEN = 'orderly-token'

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

  const res = await fetch(BASE + path, {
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
  })

  if (res.status === 401 && token && retry) {
    const refreshResponse = await fetch(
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

  const json = await res.json().catch(() => null)

  if (!res.ok) {
    throw new Error(
      json?.errors?.[0]?.pesan ??
        json?.pesan ??
        'Server bermasalah',
    )
  }

  if (!json || !('data' in json)) {
    throw new Error(
      'Format response server tidak valid.',
    )
  }

  return json.data as T
}