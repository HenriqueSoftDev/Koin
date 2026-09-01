import { apiFetch } from '../lib/api'

export type TipoConta = 'Corrente' | 'Corretora'

export interface Conta {
  id: string
  nome: string
  tipo: TipoConta
  cor: string
  saldo: number
}

async function parse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const problem = await res.json().catch(() => null)
    throw new Error(problem?.title ?? `Erro ${res.status}`)
  }
  return res.json() as Promise<T>
}

export function listContas(): Promise<Conta[]> {
  return apiFetch('/contas').then((r) => parse<Conta[]>(r))
}

export function createConta(input: { nome: string; tipo: TipoConta; cor: string; saldoInicial: number }): Promise<Conta> {
  return apiFetch('/contas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((r) => parse<Conta>(r))
}

export function getConta(id: string): Promise<Conta> {
  return apiFetch(`/contas/${id}`).then((r) => parse<Conta>(r))
}

export function updateConta(id: string, input: { nome: string; tipo: TipoConta; cor: string; saldo: number }): Promise<Conta> {
  return apiFetch(`/contas/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((r) => parse<Conta>(r))
}

export function transferir(input: { origemId: string; destinoId: string; valor: number }): Promise<void> {
  return apiFetch('/contas/transferencia', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then(async (r) => {
    if (!r.ok && r.status !== 204) {
      const problem = await r.json().catch(() => null)
      throw new Error(problem?.title ?? `Erro ${r.status}`)
    }
  })
}

export function deleteConta(id: string): Promise<void> {
  return apiFetch(`/contas/${id}`, { method: 'DELETE' }).then((r) => {
    if (!r.ok && r.status !== 204) throw new Error(`Erro ${r.status}`)
  })
}
