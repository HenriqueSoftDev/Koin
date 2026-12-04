import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { ChartTooltip } from './ChartTooltip'

export interface DonutSlice {
  nome: string
  total: number
  cor: string
}

// Resolve var(--c-*) para a cor computada (recharts não aceita var() direto no fill).
function resolveColor(v: string): string {
  if (typeof window === 'undefined' || !v.startsWith('var(')) return v
  const name = v.slice(4, -1).trim()
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#ccc'
}

export function DonutChart({
  data,
  centerLabel,
  centerValue,
}: {
  data: DonutSlice[]
  centerLabel?: string
  centerValue?: string
}) {
  return (
    <div style={{ position: 'relative', width: '100%', height: 190 }}>
      {/* Texto central fica ATRÁS do gráfico (z-index 1); o tooltip do gráfico
          (z-index 2) sobrepõe o texto ao passar o mouse/tocar. */}
      {(centerValue || centerLabel) && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          {centerLabel && (
            <span style={{ fontSize: 11.5, color: 'var(--ink-2)', fontWeight: 500 }}>{centerLabel}</span>
          )}
          {centerValue && (
            <span className="tnum" style={{ fontSize: 19, fontWeight: 700, letterSpacing: '-0.02em' }}>{centerValue}</span>
          )}
        </div>
      )}
      <div style={{ position: 'relative', zIndex: 2, width: '100%', height: '100%' }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              dataKey="total"
              nameKey="nome"
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={1.5}
              stroke="none"
              startAngle={90}
              endAngle={-270}
            >
              {data.map((d, i) => (
                <Cell key={i} fill={resolveColor(d.cor)} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} wrapperStyle={{ zIndex: 10, outline: 'none' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
