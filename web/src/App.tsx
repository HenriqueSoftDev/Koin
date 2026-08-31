import { Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { Login } from './pages/Login'
import { Dashboard } from './pages/Dashboard'
import { Lancamentos } from './pages/Lancamentos'
import { NovoLancamento } from './pages/NovoLancamento'
import { EmBreve } from './pages/EmBreve'

// Nota: o gate de autenticação (redirecionar para /login sem sessão do Supabase)
// será ligado quando a anon key estiver configurada. Por ora, todas as telas
// ficam navegáveis para validação visual.
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/lancamentos/novo" element={<NovoLancamento />} />
      <Route element={<AppShell />}>
        <Route index element={<Dashboard />} />
        <Route path="/lancamentos" element={<Lancamentos />} />
        <Route path="/cartoes" element={<EmBreve titulo="Cartões" />} />
        <Route path="/patrimonio" element={<EmBreve titulo="Patrimônio" />} />
        <Route path="/mais" element={<EmBreve titulo="Mais" />} />
      </Route>
    </Routes>
  )
}
