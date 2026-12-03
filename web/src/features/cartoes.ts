import { apiFetch } from '../lib/api'
import type { CategoriaResumo } from './lancamentos'

export interface Cartao {
  id: string
  nome: string
  cor: string
  limite: number
  diaFechamento: number
  diaVencimento: number
  faturaAberta: number
  limiteUsado: number
}

export interface FaturaItem {
  id: string
  data: string
  descricao: string
  valor: number
  parcelaAtual: number | null
  parcelaTotal: number | null
  recorrente: boolean
  categoria: CategoriaResumo | null
}

export interface Fatura {
  ano: number
  mes: number
  total: number
  itens: FaturaItem[]
}

export interface Compra {
  compraId: string
  descricao: string
  primeiraData: string
  valorParcela: number
  valorTotal: number
  parcelaTotal: number
  parcelasPresentes: number
  faltantes: number[]
  completa: boolean
  categoria: CategoriaResumo | null
}

export interface RecomporResultado {
  restauradas: number
  numeros: number[]
}

export interface CreateCartaoInput {
  nome: string
  cor: string
  limite: number
  diaFechamento: number
  diaVencimento: number
}

async function parse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const problem = await res.json().catch(() => null)
    throw new Error(problem?.title ?? `Erro ${res.status}`)
  }
  return res.json() as Promise<T>
}

export function listCartoes(): Promise<Cartao[]> {
  return apiFetch('/cartoes').then((r) => parse<Cartao[]>(r))
}

export function getCartao(id: string): Promise<Cartao> {
  return apiFetch(`/cartoes/${id}`).then((r) => parse<Cartao>(r))
}

export function getFatura(id: string, ano: number, mes: number): Promise<Fatura> {
  return apiFetch(`/cartoes/${id}/fatura?ano=${ano}&mes=${mes}`).then((r) => parse<Fatura>(r))
}

export function listCompras(cartaoId: string): Promise<Compra[]> {
  return apiFetch(`/cartoes/${cartaoId}/compras`).then((r) => parse<Compra[]>(r))
}

export function recomporCompra(cartaoId: string, compraId: string): Promise<RecomporResultado> {
  return apiFetch(`/cartoes/${cartaoId}/compras/${compraId}/recompor`, { method: 'POST' }).then((r) =>
    parse<RecomporResultado>(r),
  )
}

export function createCartao(input: CreateCartaoInput): Promise<Cartao> {
  return apiFetch('/cartoes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((r) => parse<Cartao>(r))
}

export function updateCartao(id: string, input: CreateCartaoInput): Promise<Cartao> {
  return apiFetch(`/cartoes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((r) => parse<Cartao>(r))
}

export function deleteCartao(id: string): Promise<void> {
  return apiFetch(`/cartoes/${id}`, { method: 'DELETE' }).then((r) => {
    if (!r.ok && r.status !== 204) throw new Error(`Erro ${r.status}`)
  })
}
