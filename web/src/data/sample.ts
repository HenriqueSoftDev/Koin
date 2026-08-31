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
