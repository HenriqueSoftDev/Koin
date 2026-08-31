import { supabase } from './supabase'

const API_URL = (import.meta.env.VITE_API_URL as string) ?? 'http://localhost:5207'

/**
 * fetch para a API do Koin já anexando o JWT do Supabase no header
 * Authorization. Use para qualquer rota protegida (ex.: /me).
 */
export async function apiFetch(path: string, init: RequestInit = {}) {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token

  const headers = new Headers(init.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  headers.set('Accept', 'application/json')

  return fetch(`${API_URL}${path}`, { ...init, headers })
}

export { API_URL }
