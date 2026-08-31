import { useState } from 'react'
import { DonutChart } from '../components/DonutChart'
import { CategoryIcon } from '../components/CategoryIcon'
import { Icon } from '../components/Icon'
import { formatBRL, MESES } from '../lib/format'
import {
  fixos,
  gastosMes,
  gastosPorCategoria,
  gastosPorForma,
  getCategoria,
  receitasMes,
  saldoMes,
  totalCartao,
} from '../data/sample'

export function Dashboard() {
  const [mes, setMes] = useState(7) // Agosto (0-index)
  const [pagos, setPagos] = useState<Record<string, boolean>>(
    Object.fromEntries(fixos.map((f) => [f.id, !!f.pago])),
  )

  const totalGastosCat = gastosPorCategoria.reduce((s, c) => s + c.total, 0)
  const maxForma = Math.max(...gastosPorForma.map((f) => f.total), 1)
  const fixosPagos = fixos.filter((f) => pagos[f.id]).length

  return (
    <>
      <div className="page__head">
        <div>
          <h1 className="page__title">Início</h1>
          <p className="page__sub">Resumo do mês</p>
        </div>
      </div>

      <div className="month">
        <button className="month__btn" onClick={() => setMes((m) => (m + 11) % 12)} aria-label="Mês anterior">
          <Icon name="chevron-left" size={18} />
        </button>
        <span className="month__label">{MESES[mes]} 2026</span>
        <button className="month__btn" onClick={() => setMes((m) => (m + 1) % 12)} aria-label="Próximo mês">
          <Icon name="chevron-right" size={18} />
        </button>
      </div>

      <div className="hero">
        <div className="hero__label">Saldo do mês</div>
        <div className="hero__value tnum">{formatBRL(saldoMes)}</div>
        <div className="hero__row">
          <div>
            <span>Receitas</span>
            <b className="tnum">{formatBRL(receitasMes)}</b>
          </div>
          <div>
            <span>Gastos</span>
            <b className="tnum">{formatBRL(gastosMes)}</b>
          </div>
          <div>
            <span>Fatura cartão</span>
            <b className="tnum">{formatBRL(totalCartao)}</b>
          </div>
        </div>
      </div>

      {/* Gastos por categoria */}
      <div className="section">
        <div className="section__title">Gastos por categoria</div>
        <div className="card card--pad">
          <DonutChart
            data={gastosPorCategoria}
            centerLabel="Total"
            centerValue={formatBRL(totalGastosCat)}
          />
          <div className="legend">
            {gastosPorCategoria.slice(0, 6).map((c) => (
              <div className="legend__item" key={c.nome}>
                <span className="dot" style={{ background: c.cor }} />
                <span className="legend__name">{c.nome}</span>
                <span className="legend__val tnum">{formatBRL(c.total)}</span>
                <span className="legend__pct tnum">{Math.round((c.total / totalGastosCat) * 100)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contas fixas */}
      <div className="section">
        <div className="section__title">
          Contas fixas · {fixosPagos}/{fixos.length} pagas
        </div>
        <div className="card card--pad">
          <div className="rows">
            {fixos.map((f) => {
              const cat = getCategoria(f.categoriaId)
              const pago = pagos[f.id]
              return (
                <div className="row" key={f.id}>
                  {cat && <CategoryIcon icon={cat.icon} cor={cat.cor} small />}
                  <div className="row__body">
                    <div className="row__title">{f.descricao}</div>
                    <div className="row__meta">{cat?.nome}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="row__value tnum">{formatBRL(f.valor)}</div>
                    <button
                      className={`pill ${pago ? 'pill--pos' : 'pill--warn'}`}
                      style={{ marginTop: 4, border: 'none', cursor: 'pointer' }}
                      onClick={() => setPagos((p) => ({ ...p, [f.id]: !p[f.id] }))}
                    >
                      {pago && <Icon name="check" size={12} stroke={2.6} />}
                      {pago ? 'Pago' : 'Pendente'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Por forma de pagamento */}
      <div className="section">
        <div className="section__title">Por forma de pagamento</div>
        <div className="card card--pad">
          <div className="hbars">
            {gastosPorForma.map((f) => (
              <div key={f.forma}>
                <div className="hbar__top">
                  <span>{f.forma}</span>
                  <span className="tnum" style={{ fontWeight: 600 }}>
                    {formatBRL(f.total)}
                  </span>
                </div>
                <div className="hbar__track">
                  <div className="hbar__fill" style={{ width: `${(f.total / maxForma) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
