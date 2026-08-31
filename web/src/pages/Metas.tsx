import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { CategoryIcon } from '../components/CategoryIcon'
import { formatBRL } from '../lib/format'
import { metas } from '../data/sample'

export function Metas() {
  const navigate = useNavigate()

  return (
    <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', paddingBottom: 24 }}>
      <div className="topbar">
        <button className="topbar__back" onClick={() => navigate(-1)} aria-label="Voltar">
          <Icon name="chevron-left" size={20} />
        </button>
        <span className="topbar__title" style={{ flex: 1 }}>Metas</span>
        <button className="month__btn" aria-label="Nova meta" onClick={() => navigate('/metas/nova')}>
          <Icon name="plus" size={18} />
        </button>
      </div>

      <div className="section" style={{ display: 'grid', gap: 12 }}>
        {metas.map((m) => {
          const pct = Math.round((m.aportado / m.valorTotal) * 100)
          return (
            <button
              key={m.id}
              className="card card--pad"
              style={{ textAlign: 'left', cursor: 'pointer' }}
              onClick={() => navigate(`/metas/${m.id}`)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <CategoryIcon icon={m.icon} cor={m.cor} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{m.objetivo}</div>
                  <div className="page__sub" style={{ margin: 0 }}>
                    Meta: {formatBRL(m.valorTotal)} · {m.dataLimite.split('-').reverse().join('/')}
                  </div>
                </div>
                <span style={{ fontWeight: 700, color: m.cor }}>{pct}%</span>
              </div>
              <div className="progress">
                <div className="progress__fill" style={{ width: `${pct}%`, background: m.cor }} />
              </div>
              <div className="page__sub" style={{ margin: '7px 0 0' }}>
                {formatBRL(m.aportado)} de {formatBRL(m.valorTotal)}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
