import { useNavigate } from 'react-router-dom'
import { Icon, type IconName } from '../components/Icon'

const itens: { to: string; label: string; icon: IconName; desc: string }[] = [
  { to: '/assinaturas', label: 'Assinaturas', icon: 'repeat', desc: 'Recorrências do cartão' },
  { to: '/metas', label: 'Metas', icon: 'target', desc: 'Objetivos e aportes' },
  { to: '/categorias', label: 'Categorias', icon: 'tag', desc: 'Organize seus gastos' },
  { to: '/panorama', label: 'Panorama anual', icon: 'chart', desc: 'Consolidação do ano' },
  { to: '/config', label: 'Configurações', icon: 'grid', desc: 'Conta e recorrências' },
]

export function Mais() {
  const navigate = useNavigate()
  return (
    <>
      <div className="page__head">
        <h1 className="page__title">Mais</h1>
      </div>
      <div className="section">
        <div className="card card--pad">
          <div className="rows">
            {itens.map((it) => (
              <button
                key={it.to}
                className="row"
                style={{ width: '100%', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                onClick={() => navigate(it.to)}
              >
                <span className="cat-icon cat-icon--sm" style={{ background: 'var(--surface-2)', color: 'var(--ink)' }}>
                  <Icon name={it.icon} size={18} />
                </span>
                <div className="row__body">
                  <div className="row__title">{it.label}</div>
                  <div className="row__meta">{it.desc}</div>
                </div>
                <Icon name="chevron-right" size={18} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
