import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { formatBRL } from '../lib/format'
import { panorama } from '../data/sample'

const fmtK = (v: number) => `${Math.round(v / 1000)}K`

function readVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

export function Panorama() {
  const navigate = useNavigate()
  const pos = readVar('--pos') || '#12a971'
  const neg = readVar('--neg') || '#e5484d'
  const brand = readVar('--brand') || '#0e9e74'

  const totalEntradas = panorama.reduce((s, m) => s + m.entradas, 0)
  const totalGastos = panorama.reduce((s, m) => s + m.gastos, 0)

  return (
    <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', paddingBottom: 24 }}>
      <div className="topbar">
        <button className="topbar__back" onClick={() => navigate(-1)} aria-label="Voltar">
          <Icon name="chevron-left" size={20} />
        </button>
        <span className="topbar__title">Panorama anual</span>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="stat__label">Entradas (ano)</div>
          <div className="stat__value tnum money-pos">{formatBRL(totalEntradas)}</div>
        </div>
        <div className="stat">
          <div className="stat__label">Gastos (ano)</div>
          <div className="stat__value tnum money-neg">{formatBRL(totalGastos)}</div>
        </div>
        <div className="stat">
          <div className="stat__label">Saldo</div>
          <div className="stat__value tnum">{formatBRL(totalEntradas - totalGastos)}</div>
        </div>
      </div>

      <div className="section">
        <div className="section__title">Entradas vs. gastos</div>
        <div className="card card--pad">
          <div style={{ width: '100%', height: 200 }}>
            <ResponsiveContainer>
              <BarChart data={panorama} margin={{ top: 6, right: 4, left: -18, bottom: 0 }} barGap={2}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="mes" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: 'var(--ink-3)' }} />
                <YAxis tickFormatter={fmtK} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: 'var(--ink-3)' }} width={40} />
                <Bar dataKey="entradas" fill={pos} radius={[3, 3, 0, 0]} />
                <Bar dataKey="gastos" fill={neg} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="legend" style={{ marginTop: 8 }}>
            <div className="legend__item">
              <span className="dot" style={{ background: pos }} /> <span className="legend__name">Entradas</span>
            </div>
            <div className="legend__item">
              <span className="dot" style={{ background: neg }} /> <span className="legend__name">Gastos</span>
            </div>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="section__title">Evolução do patrimônio</div>
        <div className="card card--pad">
          <div style={{ width: '100%', height: 180 }}>
            <ResponsiveContainer>
              <BarChart data={panorama} margin={{ top: 6, right: 4, left: -18, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="mes" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: 'var(--ink-3)' }} />
                <YAxis tickFormatter={fmtK} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: 'var(--ink-3)' }} width={40} />
                <Bar dataKey="patrimonio" radius={[3, 3, 0, 0]}>
                  {panorama.map((_, i) => (
                    <Cell key={i} fill={brand} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="section__title">Mês a mês</div>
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
              {panorama.map((m) => (
                <tr key={m.mes} style={{ borderTop: '1px solid var(--line)' }}>
                  <td style={{ textAlign: 'left', padding: '8px 6px', fontWeight: 600 }}>{m.mes}</td>
                  <td className="tnum money-pos" style={{ textAlign: 'right', padding: '8px 6px' }}>{formatBRL(m.entradas)}</td>
                  <td className="tnum money-neg" style={{ textAlign: 'right', padding: '8px 6px' }}>{formatBRL(m.gastos)}</td>
                  <td className="tnum" style={{ textAlign: 'right', padding: '8px 6px', fontWeight: 600 }}>{formatBRL(m.saldo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
