import { useRef } from 'react'
import { matchPath, Navigate, Route, Routes, useLocation, type Location } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { FormModal } from './components/FormModal'
import { isSupabaseConfigured } from './lib/supabase'
import { useSession } from './lib/session'
import { Login } from './pages/Login'
import { Dashboard } from './pages/Dashboard'
import { Lancamentos } from './pages/Lancamentos'
import { NovoLancamento } from './pages/NovoLancamento'
import { EditarLancamento } from './pages/EditarLancamento'
import { Cartoes } from './pages/Cartoes'
import { CartaoDetalhe } from './pages/CartaoDetalhe'
import { NovoCartao } from './pages/NovoCartao'
import { Patrimonio } from './pages/Patrimonio'
import { Transferencia } from './pages/Transferencia'
import { NovaConta } from './pages/NovaConta'
import { Metas } from './pages/Metas'
import { MetaDetalhe } from './pages/MetaDetalhe'
import { NovaMeta } from './pages/NovaMeta'
import { Categorias } from './pages/Categorias'
import { NovaCategoria } from './pages/NovaCategoria'
import { Panorama } from './pages/Panorama'
import { Assinaturas } from './pages/Assinaturas'
import { Mais } from './pages/Mais'
import { Configuracoes } from './pages/Configuracoes'

// Formulários e detalhes: abrem como modal (diálogo no desktop, tela cheia no
// mobile) por cima da tela atual.
const MODAL_ROUTES = [
  '/lancamentos/novo',
  '/lancamentos/:id/editar',
  '/cartoes/novo',
  '/cartoes/:id/editar',
  '/cartoes/:id',
  '/patrimonio/transferencia',
  '/patrimonio/conta',
  '/patrimonio/conta/:id',
  '/metas/nova',
  '/metas/:id/editar',
  '/metas/:id',
  '/categorias/nova',
  '/categorias/:id/editar',
]

const HOME_LOCATION = { pathname: '/', search: '', hash: '', state: null, key: 'default' } as Location

// Nota: o gate de sessão (redirecionar para /login sem login) será ligado ao
// conectar os dados reais; por ora as telas ficam navegáveis para validação.
export default function App() {
  const location = useLocation()
  const { session, loading } = useSession()
  const state = location.state as { background?: Location } | null
  const isModalRoute = MODAL_ROUTES.some((p) => matchPath(p, location.pathname))

  // Guarda a última tela "normal" para desenhá-la atrás do modal — assim o
  // fundo é sempre a tela de onde o modal foi aberto, sem precisar passar
  // estado em cada navegação.
  const lastNonModal = useRef<Location>(HOME_LOCATION)
  if (!isModalRoute) lastNonModal.current = location

  const background = state?.background ?? (isModalRoute ? lastNonModal.current : undefined)

  // Gate de sessão. Enquanto a sessão persistida é restaurada, mostra um splash
  // (evita piscar o login). Sem Supabase configurado (dev sem env), não bloqueia.
  if (loading) return <div className="app-splash">Koin</div>
  if (isSupabaseConfigured && !session && location.pathname !== '/login') {
    return <Navigate to="/login" replace />
  }
  if (session && location.pathname === '/login') {
    return <Navigate to="/" replace />
  }

  return (
    <>
      <Routes location={background ?? location}>
        <Route path="/login" element={<Login />} />

        {/* Fallback em tela cheia (acesso direto por URL, sem tela de fundo) */}
        <Route path="/lancamentos/novo" element={<NovoLancamento />} />
        <Route path="/lancamentos/:id/editar" element={<EditarLancamento />} />
        <Route path="/cartoes/novo" element={<NovoCartao />} />
        <Route path="/cartoes/:id/editar" element={<NovoCartao />} />
        <Route path="/patrimonio/transferencia" element={<Transferencia />} />
        <Route path="/patrimonio/conta" element={<NovaConta />} />
        <Route path="/patrimonio/conta/:id" element={<NovaConta />} />
        <Route path="/metas/nova" element={<NovaMeta />} />
        <Route path="/metas/:id/editar" element={<NovaMeta />} />
        <Route path="/categorias/nova" element={<NovaCategoria />} />
        <Route path="/categorias/:id/editar" element={<NovaCategoria />} />

        {/* Detalhes: seguem em tela cheia */}
        <Route path="/cartoes/:id" element={<CartaoDetalhe />} />
        <Route path="/metas/:id" element={<MetaDetalhe />} />

        {/* Telas com navegação (inclui as do menu "Mais") */}
        <Route element={<AppShell />}>
          <Route index element={<Dashboard />} />
          <Route path="/lancamentos" element={<Lancamentos />} />
          <Route path="/cartoes" element={<Cartoes />} />
          <Route path="/patrimonio" element={<Patrimonio />} />
          <Route path="/mais" element={<Mais />} />
          <Route path="/metas" element={<Metas />} />
          <Route path="/categorias" element={<Categorias />} />
          <Route path="/panorama" element={<Panorama />} />
          <Route path="/assinaturas" element={<Assinaturas />} />
          <Route path="/config" element={<Configuracoes />} />
        </Route>
      </Routes>

      {/* Modal por cima da tela de fundo */}
      {isModalRoute && (
        <Routes location={location}>
          <Route path="/lancamentos/novo" element={<FormModal><NovoLancamento /></FormModal>} />
          <Route path="/lancamentos/:id/editar" element={<FormModal><EditarLancamento /></FormModal>} />
          <Route path="/cartoes/novo" element={<FormModal><NovoCartao /></FormModal>} />
          <Route path="/cartoes/:id/editar" element={<FormModal><NovoCartao /></FormModal>} />
          <Route path="/cartoes/:id" element={<FormModal keepNav><CartaoDetalhe /></FormModal>} />
          <Route path="/patrimonio/transferencia" element={<FormModal><Transferencia /></FormModal>} />
          <Route path="/patrimonio/conta" element={<FormModal><NovaConta /></FormModal>} />
          <Route path="/patrimonio/conta/:id" element={<FormModal><NovaConta /></FormModal>} />
          <Route path="/metas/nova" element={<FormModal><NovaMeta /></FormModal>} />
          <Route path="/metas/:id/editar" element={<FormModal><NovaMeta /></FormModal>} />
          <Route path="/metas/:id" element={<FormModal keepNav><MetaDetalhe /></FormModal>} />
          <Route path="/categorias/nova" element={<FormModal><NovaCategoria /></FormModal>} />
          <Route path="/categorias/:id/editar" element={<FormModal><NovaCategoria /></FormModal>} />
        </Routes>
      )}
    </>
  )
}
