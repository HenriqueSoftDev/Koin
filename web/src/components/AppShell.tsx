import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Icon, type IconName } from './Icon'
import { getTheme, setTheme, type Theme } from '../lib/theme'
import { getOcultar, setOcultar } from '../lib/privacidade'

// Barra inferior (mobile): 5 itens principais.
const tabs: { to: string; label: string; icon: IconName; end?: boolean }[] = [
  { to: '/', label: 'Início', icon: 'home', end: true },
  { to: '/lancamentos', label: 'Lançamentos', icon: 'receipt' },
  { to: '/cartoes', label: 'Cartões', icon: 'card' },
  { to: '/patrimonio', label: 'Patrimônio', icon: 'wallet' },
  { to: '/mais', label: 'Mais', icon: 'grid' },
]

// Menu superior (desktop): todos os destinos, sem o "Mais".
const desktopNav: { to: string; label: string; icon: IconName; end?: boolean }[] = [
  { to: '/', label: 'Início', icon: 'home', end: true },
  { to: '/lancamentos', label: 'Lançamentos', icon: 'receipt' },
  { to: '/cartoes', label: 'Cartões', icon: 'card' },
  { to: '/patrimonio', label: 'Patrimônio', icon: 'wallet' },
  { to: '/metas', label: 'Metas', icon: 'target' },
  { to: '/assinaturas', label: 'Assinaturas', icon: 'repeat' },
  { to: '/categorias', label: 'Categorias', icon: 'tag' },
  { to: '/panorama', label: 'Panorama', icon: 'chart' },
]

export function AppShell() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const showFab = pathname === '/' || pathname === '/lancamentos'

  const [tema, setTemaState] = useState<Theme>(getTheme)
  const [ocultar, setOcultarState] = useState<boolean>(getOcultar)

  function alternarTema() {
    const proximo: Theme = tema === 'dark' ? 'light' : 'dark'
    setTheme(proximo)
    setTemaState(proximo)
  }
  function alternarOcultar() {
    const proximo = !ocultar
    setOcultar(proximo)
    setOcultarState(proximo)
  }

  return (
    <div className="shell">
      {/* Barra superior — só no desktop */}
      <header className="topnav">
        <span className="topnav__brand">Koin</span>
        <nav className="topnav__links" aria-label="Navegação principal">
          {desktopNav.map((t) => (
            <NavLink key={t.to} to={t.to} end={t.end} className="topnav__link">
              <Icon name={t.icon} size={17} />
              <span>{t.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="topnav__actions">
          <button
            className="topnav__icon"
            onClick={alternarOcultar}
            aria-label={ocultar ? 'Mostrar valores' : 'Ocultar valores'}
            title={ocultar ? 'Mostrar valores' : 'Ocultar valores'}
          >
            <Icon name={ocultar ? 'eye-off' : 'eye'} size={19} />
          </button>
          <button
            className="topnav__icon"
            onClick={alternarTema}
            aria-label="Alternar tema claro/escuro"
            title="Tema claro/escuro"
          >
            <Icon name={tema === 'dark' ? 'sun' : 'moon'} size={19} />
          </button>
          <NavLink to="/config" className="topnav__icon" aria-label="Configurações">
            <Icon name="grid" size={19} />
          </NavLink>
          <button className="topnav__add" onClick={() => navigate('/lancamentos/novo')}>
            <Icon name="plus" size={17} stroke={2.2} /> Novo lançamento
          </button>
        </div>
      </header>

      <div className="shell__scroll">
        <Outlet />
      </div>

      {showFab && (
        <button className="fab" onClick={() => navigate('/lancamentos/novo')} aria-label="Novo lançamento">
          <Icon name="plus" size={24} stroke={2.2} />
        </button>
      )}

      {/* Barra inferior — só no mobile */}
      <nav className="bottomnav" aria-label="Navegação principal">
        {tabs.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end} className="bottomnav__item">
            <Icon name={t.icon} size={22} />
            <span>{t.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
