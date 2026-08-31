// Dados de exemplo para validar as telas (serão substituídos pela API).

export type FormaPagto = 'Pix' | 'Débito' | 'Dinheiro' | 'Cartão'
export type ClasseSaida = 'fixo' | 'variavel' | 'cartao'

export interface Categoria {
  id: string
  nome: string
  cor: string // var(--c-*)
  icon: string // chave do ícone
  tipo: 'despesa' | 'receita'
}

export interface Lancamento {
  id: string
  data: string // ISO yyyy-mm-dd
  descricao: string
  valor: number
  tipo: 'entrada' | 'saida'
  classe?: ClasseSaida
  categoriaId?: string
  forma?: FormaPagto
  pago?: boolean
  recorrente?: boolean
  parcela?: { atual: number; total: number }
}

export const categorias: Categoria[] = [
  { id: 'alim', nome: 'Alimentação', cor: 'var(--c-pink)', icon: 'utensils', tipo: 'despesa' },
  { id: 'merc', nome: 'Mercado', cor: 'var(--c-green)', icon: 'cart', tipo: 'despesa' },
  { id: 'assin', nome: 'Assinaturas', cor: 'var(--c-purple)', icon: 'repeat', tipo: 'despesa' },
  { id: 'casa', nome: 'Casa', cor: 'var(--c-blue)', icon: 'home', tipo: 'despesa' },
  { id: 'transp', nome: 'Uber / transporte', cor: 'var(--c-indigo)', icon: 'car', tipo: 'despesa' },
  { id: 'lazer', nome: 'Lazer', cor: 'var(--c-cyan)', icon: 'ticket', tipo: 'despesa' },
  { id: 'saude', nome: 'Saúde', cor: 'var(--c-teal)', icon: 'heart', tipo: 'despesa' },
  { id: 'beleza', nome: 'Beleza', cor: 'var(--c-red)', icon: 'sparkles', tipo: 'despesa' },
  { id: 'desen', nome: 'Desenvolvimento', cor: 'var(--c-amber)', icon: 'book', tipo: 'despesa' },
  { id: 'sal', nome: 'Salário', cor: 'var(--c-green)', icon: 'wallet', tipo: 'receita' },
]

const catById = Object.fromEntries(categorias.map((c) => [c.id, c]))
export function getCategoria(id?: string) {
  return id ? catById[id] : undefined
}

// Mês de referência: Agosto/2026
export const lancamentos: Lancamento[] = [
  { id: '1', data: '2026-08-05', descricao: 'Salário', valor: 5200, tipo: 'entrada', categoriaId: 'sal', recorrente: true },
  { id: '2', data: '2026-08-20', descricao: 'Adiantamento', valor: 1800, tipo: 'entrada', recorrente: true },
  { id: '3', data: '2026-08-10', descricao: 'Aluguel', valor: 1450, tipo: 'saida', classe: 'fixo', categoriaId: 'casa', forma: 'Pix', pago: true, recorrente: true },
  { id: '4', data: '2026-08-10', descricao: 'Internet Vivo', valor: 99.9, tipo: 'saida', classe: 'fixo', categoriaId: 'casa', forma: 'Débito', pago: true, recorrente: true },
  { id: '5', data: '2026-08-15', descricao: 'Netflix', valor: 44.9, tipo: 'saida', classe: 'fixo', categoriaId: 'assin', forma: 'Cartão', pago: false, recorrente: true },
  { id: '6', data: '2026-08-15', descricao: 'Academia', valor: 89.9, tipo: 'saida', classe: 'fixo', categoriaId: 'saude', forma: 'Débito', pago: false, recorrente: true },
  { id: '7', data: '2026-08-03', descricao: 'Compras mercado', valor: 312.45, tipo: 'saida', classe: 'variavel', categoriaId: 'merc', forma: 'Débito' },
  { id: '8', data: '2026-08-08', descricao: 'iFood', valor: 58.9, tipo: 'saida', classe: 'variavel', categoriaId: 'alim', forma: 'Pix' },
  { id: '9', data: '2026-08-12', descricao: 'Uber', valor: 23.5, tipo: 'saida', classe: 'variavel', categoriaId: 'transp', forma: 'Pix' },
  { id: '10', data: '2026-08-18', descricao: 'Cinema', valor: 40, tipo: 'saida', classe: 'variavel', categoriaId: 'lazer', forma: 'Dinheiro' },
  { id: '11', data: '2026-08-06', descricao: 'Notebook (Senac)', valor: 416.5, tipo: 'saida', classe: 'cartao', categoriaId: 'desen', forma: 'Cartão', parcela: { atual: 2, total: 6 } },
  { id: '12', data: '2026-08-14', descricao: 'Tênis Netshoes', valor: 149.9, tipo: 'saida', classe: 'cartao', categoriaId: 'beleza', forma: 'Cartão', parcela: { atual: 1, total: 3 } },
  { id: '13', data: '2026-08-22', descricao: 'Mercado (feira)', valor: 96.2, tipo: 'saida', classe: 'variavel', categoriaId: 'merc', forma: 'Débito' },
  { id: '14', data: '2026-08-25', descricao: 'Farmácia', valor: 62.3, tipo: 'saida', classe: 'variavel', categoriaId: 'saude', forma: 'Pix' },
]

// ---- agregados derivados (o back-end fará isso via SQL depois) ----
export const receitasMes = lancamentos.filter((l) => l.tipo === 'entrada').reduce((s, l) => s + l.valor, 0)
export const gastosMes = lancamentos.filter((l) => l.tipo === 'saida').reduce((s, l) => s + l.valor, 0)
export const saldoMes = receitasMes - gastosMes

export const gastosPorCategoria = categorias
  .filter((c) => c.tipo === 'despesa')
  .map((c) => ({
    nome: c.nome,
    cor: c.cor,
    total: lancamentos
      .filter((l) => l.tipo === 'saida' && l.categoriaId === c.id)
      .reduce((s, l) => s + l.valor, 0),
  }))
  .filter((x) => x.total > 0)
  .sort((a, b) => b.total - a.total)

export const gastosPorForma: { forma: FormaPagto; total: number }[] = (
  ['Pix', 'Débito', 'Dinheiro', 'Cartão'] as FormaPagto[]
).map((forma) => ({
  forma,
  total: lancamentos.filter((l) => l.tipo === 'saida' && l.forma === forma).reduce((s, l) => s + l.valor, 0),
}))

export const fixos = lancamentos.filter((l) => l.classe === 'fixo')
export const totalCartao = lancamentos.filter((l) => l.classe === 'cartao').reduce((s, l) => s + l.valor, 0)

// ---------------- Cartões ----------------
export interface FaturaItem {
  descricao: string
  valor: number
  data: string
  parcela?: { atual: number; total: number }
}
export interface Cartao {
  id: string
  nome: string
  cor: string
  limite: number
  fechamento: number
  vencimento: number
  faturaAberta: number
  itens: FaturaItem[]
}
export const cartoes: Cartao[] = [
  {
    id: 'nu',
    nome: 'Nubank',
    cor: 'var(--c-purple)',
    limite: 4000,
    fechamento: 28,
    vencimento: 5,
    faturaAberta: 566.4,
    itens: [
      { descricao: 'Notebook (Senac)', valor: 416.5, data: '2026-08-06', parcela: { atual: 2, total: 6 } },
      { descricao: 'Tênis Netshoes', valor: 149.9, data: '2026-08-14', parcela: { atual: 1, total: 3 } },
    ],
  },
  {
    id: 'mp',
    nome: 'Mercado Pago',
    cor: 'var(--c-blue)',
    limite: 2500,
    fechamento: 20,
    vencimento: 28,
    faturaAberta: 44.9,
    itens: [{ descricao: 'Netflix', valor: 44.9, data: '2026-08-15' }],
  },
]

// ---------------- Contas & Patrimônio ----------------
export interface Conta {
  id: string
  nome: string
  tipo: 'corrente' | 'corretora'
  cor: string
  saldo: number
}
export const contas: Conta[] = [
  { id: 'nub', nome: 'Nubank', tipo: 'corrente', cor: 'var(--c-purple)', saldo: 3820.55 },
  { id: 'mpg', nome: 'Mercado Pago', tipo: 'corrente', cor: 'var(--c-blue)', saldo: 940.12 },
  { id: 'rico', nome: 'Rico', tipo: 'corretora', cor: 'var(--c-teal)', saldo: 18450.0 },
]
export const patrimonioTotal = contas.reduce((s, c) => s + c.saldo, 0)
export const investimentos = [
  { classe: 'Reserva', valor: 6000, cor: 'var(--c-green)' },
  { classe: 'Renda fixa', valor: 9450, cor: 'var(--c-blue)' },
  { classe: 'Renda variável', valor: 3000, cor: 'var(--c-amber)' },
]

// ---------------- Metas ----------------
export interface Aporte {
  data: string
  valor: number
}
export interface Meta {
  id: string
  objetivo: string
  cor: string
  icon: string
  valorTotal: number
  aportado: number
  dataLimite: string
  aportes: Aporte[]
}
export const metas: Meta[] = [
  {
    id: 'reserva',
    objetivo: 'Reserva de emergência',
    cor: 'var(--c-green)',
    icon: 'wallet',
    valorTotal: 20000,
    aportado: 6000,
    dataLimite: '2027-12',
    aportes: [
      { data: '2026-06-05', valor: 2000 },
      { data: '2026-07-05', valor: 2000 },
      { data: '2026-08-05', valor: 2000 },
    ],
  },
  {
    id: 'viagem',
    objetivo: 'Viagem',
    cor: 'var(--c-cyan)',
    icon: 'ticket',
    valorTotal: 8000,
    aportado: 3400,
    dataLimite: '2027-01',
    aportes: [
      { data: '2026-07-10', valor: 1700 },
      { data: '2026-08-10', valor: 1700 },
    ],
  },
]

// ---------------- Panorama anual ----------------
export interface MesPanorama {
  mes: string
  entradas: number
  gastos: number
  saldo: number
  patrimonio: number
}
export const panorama: MesPanorama[] = [
  { mes: 'Jan', entradas: 6800, gastos: 5100, saldo: 1700, patrimonio: 18200 },
  { mes: 'Fev', entradas: 5200, gastos: 4600, saldo: 600, patrimonio: 18800 },
  { mes: 'Mar', entradas: 7000, gastos: 5400, saldo: 1600, patrimonio: 20400 },
  { mes: 'Abr', entradas: 5200, gastos: 4900, saldo: 300, patrimonio: 20700 },
  { mes: 'Mai', entradas: 6900, gastos: 5200, saldo: 1700, patrimonio: 22400 },
  { mes: 'Jun', entradas: 5200, gastos: 4300, saldo: 900, patrimonio: 23300 },
  { mes: 'Jul', entradas: 7000, gastos: 5000, saldo: 2000, patrimonio: 21500 },
  { mes: 'Ago', entradas: 7000, gastos: 2844, saldo: 4156, patrimonio: 23210 },
]
