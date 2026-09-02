import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { CategoryIcon } from '../components/CategoryIcon'
import { formatBRL } from '../lib/format'
import { listMetas, type Meta } from '../features/metas'

function mesAno(iso: string) {
  const [a, m] = iso.split('-')
  return `${m}/${a}`
}

export function Metas() {
  const navigate = useNavigate()
  const [metas, setMetas] = useState<Meta[]>([])
  const [status, setStatus] = useState<'carregando' | 'ok' | 'erro'>('carregando')

  useEffect(() => {
    listMetas()
      .then((data) => {
        setMetas(data)
        setStatus('ok')
      })
      .catch(() => setStatus('erro'))
  }, [])

  return (
    <>
      <div className="topbar">
        <button className="topbar__back" onClick={() => navigate('/mais')} aria-label="Voltar">
          <Icon name="chevron-left" size={20} />
        </button>
        <span className="topbar__title" style={{ flex: 1 }}>Metas</span>
        <button className="month__btn" aria-label="Nova meta" onClick={() => navigate('/metas/nova')}>
          <Icon name="plus" size={18} />
        </button>
      </div>

      {status === 'carregando' && <div className="empty"><p>Carregando…</p></div>}
      {status === 'erro' && <div className="empty"><div className="empty__ring" /><h3>Não foi possível carregar</h3></div>}
      {status === 'ok' && metas.length === 0 && (
        <div className="empty">
          <div className="empty__ring" />
          <h3>Nenhuma meta</h3>
          <p>Crie uma meta para acompanhar seus objetivos.</p>
        </div>
      )}

      {status === 'ok' && metas.length > 0 && (
        <div className="section cards-2" style={{ display: 'grid', gap: 12 }}>
          {metas.map((m) => {
            const pct = m.valorTotal > 0 ? Math.round((m.aportado / m.valorTotal) * 100) : 0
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
                      Meta: {formatBRL(m.valorTotal)} · {mesAno(m.dataLimite)}
                    </div>
                  </div>
                  <span style={{ fontWeight: 700, color: m.cor }}>{pct}%</span>
                </div>
                <div className="progress">
                  <div className="progress__fill" style={{ width: `${Math.min(pct, 100)}%`, background: m.cor }} />
                </div>
                <div className="page__sub" style={{ margin: '7px 0 0' }}>
                  {formatBRL(m.aportado)} de {formatBRL(m.valorTotal)}
                </div>
              </button>
            )
          })}
        </div>
      )}
    </>
  )
}
