import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Icon, type IconName } from './Icon'

const tabs: { to: string; label: string; icon: IconName; end?: boolean }[] = [
  { to: '/', label: 'Início', icon: 'home', end: true },
  { to: '/lancamentos', label: 'Lançamentos', icon: 'receipt' },
  { to: '/cartoes', label: 'Cartões', icon: 'card' },
  { to: '/patrimonio', label: 'Patrimônio', icon: 'wallet' },
  { to: '/mais', label: 'Mais', icon: 'grid' },
]

export function AppShell() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  // FAB de novo lançamento aparece nas telas de acompanhamento (não em "Mais").
  const showFab = pathname === '/' || pathname === '/lancamentos'

  return (
    <div className="shell">
      <div className="shell__scroll">
        <Outlet />
      </div>

      {showFab && (
        <button className="fab" onClick={() => navigate('/lancamentos/novo')} aria-label="Novo lançamento">
          <Icon name="plus" size={24} stroke={2.2} />
        </button>
      )}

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
