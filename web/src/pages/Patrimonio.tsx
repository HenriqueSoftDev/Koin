import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { CategoryIcon } from '../components/CategoryIcon'
import { formatBRL } from '../lib/format'
import { contas, investimentos, patrimonioTotal } from '../data/sample'

export function Patrimonio() {
  const navigate = useNavigate()
  const totalInvest = investimentos.reduce((s, i) => s + i.valor, 0)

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
        <div className="hero__value tnum">{formatBRL(patrimonioTotal)}</div>
        <div className="page__sub" style={{ color: 'rgba(255,255,255,.6)', margin: '10px 0 0' }}>
          Controle manual, independente dos lançamentos do mês.
        </div>
      </div>

      <div className="section" style={{ paddingBottom: 0 }}>
        <button className="btn btn--outline" onClick={() => navigate('/patrimonio/transferencia')}>
          <Icon name="repeat" size={18} /> Transferência / aporte
        </button>
      </div>

      <div className="section">
        <div className="section__title">Contas</div>
        <div className="card card--pad">
          <div className="rows">
            {contas.map((c) => (
              <div className="row" key={c.id}>
                <CategoryIcon icon={c.tipo === 'corretora' ? 'chart' : 'wallet'} cor={c.cor} small />
                <div className="row__body">
                  <div className="row__title">{c.nome}</div>
                  <div className="row__meta">{c.tipo === 'corretora' ? 'Corretora' : 'Conta corrente'}</div>
                </div>
                <div className="row__value tnum">{formatBRL(c.saldo)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="section">
        <div className="section__title">Investimentos · {formatBRL(totalInvest)}</div>
        <div className="card card--pad">
          <div className="hbars">
            {investimentos.map((i) => (
              <div key={i.classe}>
                <div className="hbar__top">
                  <span>{i.classe}</span>
                  <span className="tnum" style={{ fontWeight: 600 }}>
                    {formatBRL(i.valor)}
                  </span>
                </div>
                <div className="hbar__track">
                  <div className="hbar__fill" style={{ width: `${(i.valor / totalInvest) * 100}%`, background: i.cor }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
