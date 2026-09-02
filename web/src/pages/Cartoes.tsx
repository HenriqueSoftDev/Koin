import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { CategoryIcon } from '../components/CategoryIcon'
import { formatBRL } from '../lib/format'
import { listCartoes, type Cartao } from '../features/cartoes'

export function Cartoes() {
  const navigate = useNavigate()
  const [cartoes, setCartoes] = useState<Cartao[]>([])
  const [status, setStatus] = useState<'carregando' | 'ok' | 'erro'>('carregando')

  useEffect(() => {
    listCartoes()
      .then((data) => {
        setCartoes(data)
        setStatus('ok')
      })
      .catch(() => setStatus('erro'))
  }, [])

  return (
    <>
      <div className="page__head">
        <h1 className="page__title">Cartões</h1>
        <button className="month__btn" aria-label="Novo cartão" onClick={() => navigate('/cartoes/novo')}>
          <Icon name="plus" size={18} />
        </button>
      </div>

      {status === 'carregando' && <div className="empty"><p>Carregando…</p></div>}
      {status === 'erro' && (
        <div className="empty">
          <div className="empty__ring" />
          <h3>Não foi possível carregar</h3>
        </div>
      )}

      {status === 'ok' && cartoes.length === 0 && (
        <div className="empty">
          <div className="empty__ring" />
          <h3>Nenhum cartão</h3>
          <p>Cadastre um cartão para acompanhar as faturas.</p>
        </div>
      )}

      {status === 'ok' && cartoes.length > 0 && (
        <div className="section cards-2" style={{ display: 'grid', gap: 12 }}>
          {cartoes.map((c) => {
            const usado = c.limite > 0 ? (c.limiteUsado / c.limite) * 100 : 0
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
                      Fecha dia {c.diaFechamento} · vence dia {c.diaVencimento}
                    </div>
                  </div>
                  <Icon name="chevron-right" size={18} />
                </div>

                <div className="hbar__top">
                  <span style={{ color: 'var(--ink-2)' }}>Fatura aberta</span>
                  <span className="tnum" style={{ fontWeight: 700 }}>{formatBRL(c.faturaAberta)}</span>
                </div>
                <div className="hbar__track" style={{ marginTop: 6 }}>
                  <div className="hbar__fill" style={{ width: `${Math.min(usado, 100)}%`, background: c.cor }} />
                </div>
                <div className="page__sub" style={{ margin: '6px 0 0' }}>
                  {formatBRL(c.limiteUsado)} de {formatBRL(c.limite)} · {formatBRL(c.limite - c.limiteUsado)} disponível
                </div>
              </button>
            )
          })}
        </div>
      )}
    </>
  )
}
