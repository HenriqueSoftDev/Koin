import { useNavigate, useParams } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { formatBRL, formatDayMonth } from '../lib/format'
import { metas } from '../data/sample'

export function MetaDetalhe() {
  const navigate = useNavigate()
  const { id } = useParams()
  const meta = metas.find((m) => m.id === id)

  if (!meta) {
    return (
      <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto' }}>
        <div className="topbar">
          <button className="topbar__back" onClick={() => navigate(-1)} aria-label="Voltar">
            <Icon name="chevron-left" size={20} />
          </button>
          <span className="topbar__title">Meta</span>
        </div>
        <div className="empty">
          <p>Meta não encontrada.</p>
        </div>
      </div>
    )
  }

  const pct = Math.round((meta.aportado / meta.valorTotal) * 100)
  const restante = meta.valorTotal - meta.aportado

  return (
    <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', paddingBottom: 24 }}>
      <div className="topbar">
        <button className="topbar__back" onClick={() => navigate(-1)} aria-label="Voltar">
          <Icon name="chevron-left" size={20} />
        </button>
        <span className="topbar__title">{meta.objetivo}</span>
      </div>

      <div className="hero" style={{ background: meta.cor }}>
        <div className="hero__label">Guardado · {pct}%</div>
        <div className="hero__value tnum">{formatBRL(meta.aportado)}</div>
        <div className="progress" style={{ background: 'rgba(255,255,255,.25)', marginTop: 14 }}>
          <div className="progress__fill" style={{ width: `${pct}%`, background: '#fff' }} />
        </div>
        <div className="hero__row">
          <div>
            <span>Meta</span>
            <b className="tnum">{formatBRL(meta.valorTotal)}</b>
          </div>
          <div>
            <span>Faltam</span>
            <b className="tnum">{formatBRL(restante)}</b>
          </div>
          <div>
            <span>Até</span>
            <b>{meta.dataLimite.split('-').reverse().join('/')}</b>
          </div>
        </div>
      </div>

      <div className="section">
        <button className="btn btn--primary">
          <Icon name="plus" size={18} stroke={2.3} /> Registrar aporte
        </button>
      </div>

      <div className="section">
        <div className="section__title">Aportes</div>
        <div className="card card--pad">
          <div className="rows">
            {[...meta.aportes].reverse().map((a, i) => (
              <div className="row" key={i}>
                <div className="row__body">
                  <div className="row__title">Aporte</div>
                  <div className="row__meta">{formatDayMonth(a.data)}</div>
                </div>
                <div className="row__value tnum money-pos">+ {formatBRL(a.valor)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
