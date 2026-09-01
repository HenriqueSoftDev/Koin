import { apiFetch } from '../lib/api'

export type TipoCategoria = 'Despesa' | 'Receita'

export interface Categoria {
  id: string
  nome: string
  cor: string
  icon: string
  descricao?: string | null
  tipo: TipoCategoria
}

export interface CreateCategoriaInput {
  nome: string
  cor: string
  icon: string
  descricao?: string
  tipo: TipoCategoria
}

async function parse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const problem = await res.json().catch(() => null)
    throw new Error(problem?.title ?? `Erro ${res.status}`)
  }
  return res.json() as Promise<T>
}

export function listCategorias(): Promise<Categoria[]> {
  return apiFetch('/categorias').then((r) => parse<Categoria[]>(r))
}

export function createCategoria(input: CreateCategoriaInput): Promise<Categoria> {
  return apiFetch('/categorias', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((r) => parse<Categoria>(r))
}

export function getCategoria(id: string): Promise<Categoria> {
  return apiFetch(`/categorias/${id}`).then((r) => parse<Categoria>(r))
}

export function updateCategoria(id: string, input: Omit<CreateCategoriaInput, 'tipo'>): Promise<Categoria> {
  return apiFetch(`/categorias/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }).then((r) => parse<Categoria>(r))
}

export function seedCategoriasPadrao(): Promise<Categoria[]> {
  return apiFetch('/categorias/padrao', { method: 'POST' }).then((r) => parse<Categoria[]>(r))
}

export function deleteCategoria(id: string): Promise<void> {
  return apiFetch(`/categorias/${id}`, { method: 'DELETE' }).then((r) => {
    if (!r.ok && r.status !== 204) throw new Error(`Erro ${r.status}`)
  })
}
