import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { contas } from '../data/sample'

const destinosInvest = ['Reserva', 'Renda fixa', 'Renda variável']

export function Transferencia() {
  const navigate = useNavigate()
  const [modo, setModo] = useState<'transferencia' | 'aporte'>('transferencia')

  return (
    <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <div className="topbar">
        <button className="topbar__back" onClick={() => navigate(-1)} aria-label="Voltar">
          <Icon name="chevron-left" size={20} />
        </button>
        <span className="topbar__title">Transferência / aporte</span>
      </div>

      <div style={{ padding: '4px 16px 8px', flex: 1 }}>
        <div className="segmented" style={{ marginBottom: 18 }}>
          <button className={`segmented__btn${modo === 'transferencia' ? ' is-active' : ''}`} onClick={() => setModo('transferencia')}>
            Entre contas
          </button>
          <button className={`segmented__btn${modo === 'aporte' ? ' is-active' : ''}`} onClick={() => setModo('aporte')}>
            Aporte
          </button>
        </div>

        <label className="field">
          <span className="field__label">Valor</span>
          <div className="prefix">
            <span>R$</span>
            <input inputMode="decimal" placeholder="0,00" />
          </div>
        </label>

        <label className="field">
          <span className="field__label">De</span>
          <select className="select" defaultValue={contas[0].id}>
            {contas.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">{modo === 'aporte' ? 'Para (investimento)' : 'Para'}</span>
          <select className="select" defaultValue="">
            <option value="" disabled>
              Selecione
            </option>
            {(modo === 'aporte' ? destinosInvest : contas.map((c) => c.nome)).map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">Data</span>
          <input className="input" type="date" defaultValue="2026-08-31" />
        </label>

        <div className="note-inline card card--pad" style={{ background: 'var(--surface-3)', fontSize: 12.5, color: 'var(--ink-2)' }}>
          Movimenta apenas o saldo entre contas. Não é despesa e não entra nos gastos do mês.
        </div>
      </div>

      <div className="formbar">
        <button className="btn btn--primary" onClick={() => navigate(-1)}>
          <Icon name="check" size={19} stroke={2.4} /> Confirmar
        </button>
      </div>
    </div>
  )
}
