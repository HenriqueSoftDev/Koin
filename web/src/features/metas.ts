import { apiFetch } from '../lib/api'

export interface Aporte {
  id: string
  data: string
  valor: number
}

export interface Meta {
  id: string
  objetivo: string
  cor: string
  icon: string
  valorTotal: number
  dataLimite: string // yyyy-mm-dd
  aportado: number
  aportes: Aporte[]
}

async function parse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const problem = await res.json().catch(() => null)
    throw new Error(problem?.title ?? `Erro ${res.status}`)
  }
  return res.json() as Promise<T>
}

export function listMetas(): Promise<Meta[]> {
  return apiFetch('/metas').then((r) => parse<Meta[]>(r))
}

export function getMeta(id: string): Promise<Meta> {
  return apiFetch(`/metas/${id}`).then((r) => parse<Meta>(r))
}

export function createMeta(input: { objetivo: string; cor: string; icon: string; valorTotal: number; dataLimite: string }): Promise<Meta> {
  return apiFetch('/metas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((r) => parse<Meta>(r))
}

export function updateMeta(id: string, input: { objetivo: string; cor: string; icon: string; valorTotal: number; dataLimite: string }): Promise<Meta> {
  return apiFetch(`/metas/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((r) => parse<Meta>(r))
}

export function addAporte(metaId: string, input: { valor: number; data: string }): Promise<Meta> {
  return apiFetch(`/metas/${metaId}/aportes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((r) => parse<Meta>(r))
}

export function updateAporte(metaId: string, aporteId: string, input: { valor: number; data: string }): Promise<Meta> {
  return apiFetch(`/metas/${metaId}/aportes/${aporteId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((r) => parse<Meta>(r))
}

export function deleteAporte(metaId: string, aporteId: string): Promise<Meta> {
  return apiFetch(`/metas/${metaId}/aportes/${aporteId}`, { method: 'DELETE' }).then((r) => parse<Meta>(r))
}

export function deleteMeta(id: string): Promise<void> {
  return apiFetch(`/metas/${id}`, { method: 'DELETE' }).then((r) => {
    if (!r.ok && r.status !== 204) throw new Error(`Erro ${r.status}`)
  })
}
