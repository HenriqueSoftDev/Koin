import { apiFetch } from '../lib/api'

export type TipoLancamento = 'Entrada' | 'Saida'
export type ClasseSaida = 'Fixo' | 'Variavel' | 'Cartao'
export type FormaPagamento = 'Pix' | 'Debito' | 'Dinheiro' | 'Cartao'

export interface CategoriaResumo {
  id: string
  nome: string
  cor: string
  icon: string
}

export interface Lancamento {
  id: string
  data: string // yyyy-mm-dd
  descricao: string
  valor: number
  tipo: TipoLancamento
  classe: ClasseSaida | null
  formaPagamento: FormaPagamento | null
  pago: boolean
  recorrente: boolean
  categoria: CategoriaResumo | null
  parcelaAtual: number | null
  parcelaTotal: number | null
}

export interface CreateLancamentoInput {
  data: string
  descricao: string
  valor: number
  tipo: TipoLancamento
  classe?: ClasseSaida | null
  formaPagamento?: FormaPagamento | null
  pago: boolean
  categoriaId?: string | null
  recorrente: boolean
  cartaoId?: string | null
  parcelas?: number | null
}

async function parse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const problem = await res.json().catch(() => null)
    throw new Error(problem?.title ?? `Erro ${res.status}`)
  }
  return res.json() as Promise<T>
}

export function listLancamentos(ano: number, mes: number): Promise<Lancamento[]> {
  return apiFetch(`/lancamentos?ano=${ano}&mes=${mes}`).then((r) => parse<Lancamento[]>(r))
}

export function createLancamento(input: CreateLancamentoInput): Promise<Lancamento> {
  return apiFetch('/lancamentos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((r) => parse<Lancamento>(r))
}

export interface UpdateLancamentoInput {
  data: string
  descricao: string
  valor: number
  classe?: ClasseSaida | null
  formaPagamento?: FormaPagamento | null
  categoriaId?: string | null
}

export function getLancamento(id: string): Promise<Lancamento> {
  return apiFetch(`/lancamentos/${id}`).then((r) => parse<Lancamento>(r))
}

export function updateLancamento(id: string, input: UpdateLancamentoInput): Promise<Lancamento> {
  return apiFetch(`/lancamentos/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((r) => parse<Lancamento>(r))
}

export function setPago(id: string, pago: boolean): Promise<Lancamento> {
  return apiFetch(`/lancamentos/${id}/pago`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pago }),
  }).then((r) => parse<Lancamento>(r))
}

export function deleteLancamento(id: string): Promise<void> {
  return apiFetch(`/lancamentos/${id}`, { method: 'DELETE' }).then((r) => {
    if (!r.ok && r.status !== 204) throw new Error(`Erro ${r.status}`)
  })
}

// rótulos de exibição (a API usa nomes de enum sem acento)
export const formaLabel: Record<FormaPagamento, string> = {
  Pix: 'Pix',
  Debito: 'Débito',
  Dinheiro: 'Dinheiro',
  Cartao: 'Cartão',
}
