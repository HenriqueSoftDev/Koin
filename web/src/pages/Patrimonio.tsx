import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { CategoryIcon } from '../components/CategoryIcon'
import { formatBRL } from '../lib/format'
import { listContas, type Conta } from '../features/contas'

export function Patrimonio() {
  const navigate = useNavigate()
  const [contas, setContas] = useState<Conta[]>([])
  const [status, setStatus] = useState<'carregando' | 'ok' | 'erro'>('carregando')

  useEffect(() => {
    listContas()
      .then((data) => {
        setContas(data)
        setStatus('ok')
      })
      .catch(() => setStatus('erro'))
  }, [])

  const total = contas.reduce((s, c) => s + c.saldo, 0)

  return (
    <>
      <div className="page__head">
        <h1 className="page__title">Patrimônio</h1>
        <button className="month__btn" aria-label="Nova conta" onClick={() => navigate('/patrimonio/conta')}>
          <Icon name="plus" size={18} />
        </button>
      </div>

      <div className="hero">
        <div className="hero__label">Patrimônio total</div>
        <div className="hero__value tnum">{formatBRL(total)}</div>
        <div className="page__sub" style={{ color: 'rgba(255,255,255,.6)', margin: '10px 0 0' }}>
          Controle manual, independente dos lançamentos do mês.
        </div>
      </div>

      <div className="section" style={{ paddingBottom: 0 }}>
        <button
          className="btn btn--outline"
          onClick={() => navigate('/patrimonio/transferencia')}
          disabled={contas.length < 2}
        >
          <Icon name="repeat" size={18} /> Transferência
        </button>
      </div>

      <div className="section">
        <div className="section__title">Contas</div>

        {status === 'carregando' && <div className="empty"><p>Carregando…</p></div>}
        {status === 'erro' && (
          <div className="empty"><div className="empty__ring" /><h3>Não foi possível carregar</h3></div>
        )}
        {status === 'ok' && contas.length === 0 && (
          <div className="empty">
            <div className="empty__ring" />
            <h3>Nenhuma conta</h3>
            <p>Cadastre uma conta para acompanhar o patrimônio.</p>
          </div>
        )}

        {status === 'ok' && contas.length > 0 && (
          <div className="card card--pad">
            <div className="rows">
              {contas.map((c) => (
                <button
                  className="row"
                  key={c.id}
                  onClick={() => navigate(`/patrimonio/conta/${c.id}`)}
                  style={{ width: '100%', background: 'transparent', border: 'none', borderBottom: '1px solid var(--line)', cursor: 'pointer', textAlign: 'left' }}
                >
                  <CategoryIcon icon={c.tipo === 'Corretora' ? 'chart' : 'wallet'} cor={c.cor} small />
                  <div className="row__body">
                    <div className="row__title">{c.nome}</div>
                    <div className="row__meta">{c.tipo === 'Corretora' ? 'Corretora' : 'Conta corrente'}</div>
                  </div>
                  <div className="row__value tnum">{formatBRL(c.saldo)}</div>
                  <Icon name="chevron-right" size={16} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
