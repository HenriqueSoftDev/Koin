import { Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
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
import { Mais } from './pages/Mais'
import { Configuracoes } from './pages/Configuracoes'

// Nota: o gate de sessão (redirecionar para /login sem login) será ligado ao
// conectar os dados reais; por ora as telas ficam navegáveis para validação.
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Formulários e detalhes: tela cheia (com voltar, sem barra inferior) */}
      <Route path="/lancamentos/novo" element={<NovoLancamento />} />
      <Route path="/lancamentos/:id/editar" element={<EditarLancamento />} />
      <Route path="/cartoes/novo" element={<NovoCartao />} />
      <Route path="/cartoes/:id" element={<CartaoDetalhe />} />
      <Route path="/patrimonio/transferencia" element={<Transferencia />} />
      <Route path="/patrimonio/conta" element={<NovaConta />} />
      <Route path="/patrimonio/conta/:id" element={<NovaConta />} />
      <Route path="/cartoes/:id/editar" element={<NovoCartao />} />
      <Route path="/metas/nova" element={<NovaMeta />} />
      <Route path="/metas/:id/editar" element={<NovaMeta />} />
      <Route path="/metas/:id" element={<MetaDetalhe />} />
      <Route path="/categorias/nova" element={<NovaCategoria />} />
      <Route path="/categorias/:id/editar" element={<NovaCategoria />} />

      {/* Telas com navegação inferior (inclui as do menu "Mais") */}
      <Route element={<AppShell />}>
        <Route index element={<Dashboard />} />
        <Route path="/lancamentos" element={<Lancamentos />} />
        <Route path="/cartoes" element={<Cartoes />} />
        <Route path="/patrimonio" element={<Patrimonio />} />
        <Route path="/mais" element={<Mais />} />
        <Route path="/metas" element={<Metas />} />
        <Route path="/categorias" element={<Categorias />} />
        <Route path="/panorama" element={<Panorama />} />
        <Route path="/config" element={<Configuracoes />} />
      </Route>
    </Routes>
  )
}
