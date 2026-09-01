import { apiFetch } from '../lib/api'
import type { CategoriaResumo, FormaPagamento } from './lancamentos'

export interface GastoPorCategoria {
  categoriaId: string | null
  nome: string
  cor: string
  icon: string
  total: number
}

export interface GastoPorForma {
  forma: FormaPagamento
  total: number
}

export interface FixoResumo {
  id: string
  descricao: string
  valor: number
  pago: boolean
  categoria: CategoriaResumo | null
}

export interface Dashboard {
  ano: number
  mes: number
  receitas: number
  gastos: number
  saldo: number
  totalCartao: number
  porCategoria: GastoPorCategoria[]
  porForma: GastoPorForma[]
  fixos: FixoResumo[]
}

export function getDashboard(ano: number, mes: number): Promise<Dashboard> {
  return apiFetch(`/dashboard?ano=${ano}&mes=${mes}`).then(async (r) => {
    if (!r.ok) throw new Error(`Erro ${r.status}`)
    return r.json() as Promise<Dashboard>
  })
}
