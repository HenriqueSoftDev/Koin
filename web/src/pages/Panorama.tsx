import { useCallback, useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { InfoHint } from '../components/InfoHint'
import { ChartTooltip } from '../components/ChartTooltip'
import { formatBRL, MESES } from '../lib/format'
import { getPanorama, type Panorama as PanoramaData } from '../features/panorama'

const fmtK = (v: number) => `${Math.round(v / 1000)}K`
const abrev = (m: number) => MESES[m - 1].slice(0, 3)

function readVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

const hoje = new Date()

export function Panorama() {
  const navigate = useNavigate()
  const [ano, setAno] = useState(hoje.getFullYear())
  const [data, setData] = useState<PanoramaData | null>(null)
  const [status, setStatus] = useState<'carregando' | 'ok' | 'erro'>('carregando')

  const carregar = useCallback(() => {
    setStatus('carregando')
    getPanorama(ano)
      .then((d) => {
        setData(d)
        setStatus('ok')
      })
      .catch(() => setStatus('erro'))
  }, [ano])

  useEffect(() => {
    carregar()
  }, [carregar])

  const pos = readVar('--pos') || '#12a971'
  const neg = readVar('--neg') || '#e5484d'
  const brand = readVar('--brand') || '#0e9e74'

  const chart = data?.meses.map((m) => ({ mes: abrev(m.mes), entradas: m.entradas, gastos: m.gastos, acumulado: m.acumulado })) ?? []

  return (
    <div style={{ paddingBottom: 24 }}>
      <div className="topbar">
        <button className="topbar__back" onClick={() => navigate('/mais')} aria-label="Voltar">
          <Icon name="chevron-left" size={20} />
        </button>
        <span className="topbar__title">Panorama anual</span>
      </div>

      <div className="month">
        <button className="month__btn" onClick={() => setAno((a) => a - 1)} aria-label="Ano anterior">
          <Icon name="chevron-left" size={18} />
        </button>
        <span className="month__label">{ano}</span>
        <button className="month__btn" onClick={() => setAno((a) => a + 1)} aria-label="Próximo ano">
          <Icon name="chevron-right" size={18} />
        </button>
      </div>

      {status === 'carregando' && <div className="empty"><p>Carregando…</p></div>}
      {status === 'erro' && <div className="empty"><div className="empty__ring" /><h3>Não foi possível carregar</h3></div>}

      {status === 'ok' && data && (
        <>
          <div className="stats">
            <div className="stat">
              <div className="stat__label">Entradas (ano)</div>
              <div className="stat__value tnum money-pos">{formatBRL(data.totalEntradas)}</div>
            </div>
            <div className="stat">
              <div className="stat__label">Gastos (ano)</div>
              <div className="stat__value tnum money-neg">{formatBRL(data.totalGastos)}</div>
            </div>
            <div className="stat">
              <div className="stat__label">Saldo</div>
              <div className="stat__value tnum">{formatBRL(data.totalSaldo)}</div>
            </div>
          </div>

          <div className="panorama-charts">
          <div className="section">
            <div className="section__title">
              Entradas vs. gastos
              <InfoHint text="Compara, mês a mês do ano selecionado, o total que entrou (receitas) com o total que saiu (gastos). Barras de entradas acima das de gastos indicam meses em que você guardou dinheiro." />
            </div>
            <div className="card card--pad">
              <div style={{ width: '100%', height: 200 }}>
                <ResponsiveContainer>
                  <BarChart data={chart} margin={{ top: 6, right: 4, left: -18, bottom: 0 }} barGap={2}>
                    <CartesianGrid vertical={false} stroke="var(--line)" />
                    <XAxis dataKey="mes" interval={0} tickLine={false} axisLine={false} tick={{ fontSize: 9.5, fill: 'var(--ink-3)' }} />
                    <YAxis tickFormatter={fmtK} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: 'var(--ink-3)' }} width={40} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--surface-2)' }} />
                    <Bar name="Entradas" dataKey="entradas" fill={pos} radius={[3, 3, 0, 0]} />
                    <Bar name="Gastos" dataKey="gastos" fill={neg} radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="legend" style={{ marginTop: 8 }}>
                <div className="legend__item"><span className="dot" style={{ background: pos }} /> <span className="legend__name">Entradas</span></div>
                <div className="legend__item"><span className="dot" style={{ background: neg }} /> <span className="legend__name">Gastos</span></div>
              </div>
            </div>
          </div>

          <div className="section">
            <div className="section__title">
              Saldo acumulado no ano
              <InfoHint text="Soma corrente do saldo (entradas menos gastos) ao longo do ano: cada mês soma o resultado ao anterior. Mostra se, no acumulado, você está no positivo ou no negativo." />
            </div>
            <div className="card card--pad">
              <div style={{ width: '100%', height: 180 }}>
                <ResponsiveContainer>
                  <BarChart data={chart} margin={{ top: 6, right: 4, left: -18, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="var(--line)" />
                    <XAxis dataKey="mes" interval={0} tickLine={false} axisLine={false} tick={{ fontSize: 9.5, fill: 'var(--ink-3)' }} />
                    <YAxis tickFormatter={fmtK} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: 'var(--ink-3)' }} width={40} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--surface-2)' }} />
                    <Bar name="Acumulado" dataKey="acumulado" radius={[3, 3, 0, 0]}>
                      {chart.map((_, i) => <Cell key={i} fill={brand} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
          </div>

          <div className="section">
            <div className="section__title">
              Mês a mês
              <InfoHint text="Tabela com os números de cada mês do ano: entradas, gastos e o saldo do mês. É o detalhamento por trás dos gráficos acima." />
            </div>
            <div className="card card--pad" style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ color: 'var(--ink-3)', textAlign: 'right' }}>
                    <th style={{ textAlign: 'left', padding: '4px 6px', fontWeight: 600 }}>Mês</th>
                    <th style={{ padding: '4px 6px', fontWeight: 600 }}>Entradas</th>
                    <th style={{ padding: '4px 6px', fontWeight: 600 }}>Gastos</th>
                    <th style={{ padding: '4px 6px', fontWeight: 600 }}>Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  {data.meses.map((m) => (
                    <tr key={m.mes} style={{ borderTop: '1px solid var(--line)' }}>
                      <td style={{ textAlign: 'left', padding: '8px 6px', fontWeight: 600 }}>{abrev(m.mes)}</td>
                      <td className="tnum money-pos" style={{ textAlign: 'right', padding: '8px 6px' }}>{formatBRL(m.entradas)}</td>
                      <td className="tnum money-neg" style={{ textAlign: 'right', padding: '8px 6px' }}>{formatBRL(m.gastos)}</td>
                      <td className="tnum" style={{ textAlign: 'right', padding: '8px 6px', fontWeight: 600 }}>{formatBRL(m.saldo)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
