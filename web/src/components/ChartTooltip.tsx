import { formatBRL } from '../lib/format'

interface TooltipPayload {
  name?: string
  value?: number
  color?: string
}

/**
 * Tooltip do recharts no visual do Koin. Aparece no hover (desktop) e no toque
 * (mobile), mostrando o valor exato de cada série.
 */
export function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: TooltipPayload[]
  label?: string
}) {
  if (!active || !payload || payload.length === 0) return null

  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--line)',
        borderRadius: 12,
        padding: '10px 13px',
        boxShadow: 'var(--shadow)',
        minWidth: 150,
      }}
    >
      {label && <div style={{ fontWeight: 700, fontSize: 12.5, marginBottom: 7 }}>{label}</div>}
      {payload.map((p, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '2px 0', fontSize: 12.5 }}>
          <span style={{ width: 9, height: 9, borderRadius: 3, background: p.color, flex: 'none' }} />
          <span style={{ color: 'var(--ink-2)' }}>{p.name}</span>
          <b className="tnum" style={{ marginLeft: 'auto' }}>{formatBRL(p.value ?? 0)}</b>
        </div>
      ))}
    </div>
  )
}
