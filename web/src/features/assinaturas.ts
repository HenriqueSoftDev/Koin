import { apiFetch } from '../lib/api'
import type { CategoriaResumo } from './lancamentos'

export interface Assinatura {
  recorrenciaId: string
  descricao: string
  valorMensal: number
  cartaoId: string
  cartaoNome: string
  cartaoCor: string
  categoria: CategoriaResumo | null
  primeiraCompetencia: string
  ultimaCompetencia: string
  proximaCobranca: string | null
  ocorrenciasRestantes: number
  expirada: boolean
}

async function ok(res: Response): Promise<void> {
  if (!res.ok && res.status !== 204) {
    const problem = await res.json().catch(() => null)
    throw new Error(problem?.title ?? `Erro ${res.status}`)
  }
}

export function listAssinaturas(): Promise<Assinatura[]> {
  return apiFetch('/assinaturas').then(async (r) => {
    if (!r.ok) throw new Error(`Erro ${r.status}`)
    return r.json() as Promise<Assinatura[]>
  })
}

export function reajustarAssinatura(id: string, input: { valor: number; aPartirDe: string }): Promise<void> {
  return apiFetch(`/assinaturas/${id}/valor`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then(ok)
}

export function editarAssinatura(
  id: string,
  input: { descricao: string; cartaoId: string; categoriaId: string | null },
): Promise<void> {
  return apiFetch(`/assinaturas/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then(ok)
}

export function renovarAssinatura(id: string): Promise<void> {
  return apiFetch(`/assinaturas/${id}/renovar`, { method: 'POST' }).then(ok)
}

export function encerrarAssinatura(id: string, aPartirDe: string): Promise<void> {
  return apiFetch(`/assinaturas/${id}?aPartirDe=${aPartirDe}`, { method: 'DELETE' }).then(ok)
}
