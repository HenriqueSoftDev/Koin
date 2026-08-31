import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { CategoryIcon } from '../components/CategoryIcon'
import { formatBRL } from '../lib/format'
import { cartoes } from '../data/sample'

export function Cartoes() {
  const navigate = useNavigate()

  return (
    <>
      <div className="page__head">
        <h1 className="page__title">Cartões</h1>
        <button className="month__btn" aria-label="Novo cartão" onClick={() => navigate('/cartoes/novo')}>
          <Icon name="plus" size={18} />
        </button>
      </div>

      <div className="section" style={{ display: 'grid', gap: 12 }}>
        {cartoes.map((c) => {
          const usado = (c.faturaAberta / c.limite) * 100
          return (
            <button
              key={c.id}
              className="card card--pad"
              style={{ textAlign: 'left', border: '1px solid var(--line)', cursor: 'pointer' }}
              onClick={() => navigate(`/cartoes/${c.id}`)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <CategoryIcon icon="card" cor={c.cor} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{c.nome}</div>
                  <div className="page__sub" style={{ margin: 0 }}>
                    Fecha dia {c.fechamento} · vence dia {c.vencimento}
                  </div>
                </div>
                <Icon name="chevron-right" size={18} />
              </div>

              <div className="hbar__top">
                <span style={{ color: 'var(--ink-2)' }}>Fatura aberta</span>
                <span className="tnum" style={{ fontWeight: 700 }}>
                  {formatBRL(c.faturaAberta)}
                </span>
              </div>
              <div className="hbar__track" style={{ marginTop: 6 }}>
                <div className="hbar__fill" style={{ width: `${usado}%`, background: c.cor }} />
              </div>
              <div className="page__sub" style={{ margin: '6px 0 0' }}>
                {formatBRL(c.faturaAberta)} de {formatBRL(c.limite)} · {formatBRL(c.limite - c.faturaAberta)} disponível
              </div>
            </button>
          )
        })}
      </div>
    </>
  )
}
