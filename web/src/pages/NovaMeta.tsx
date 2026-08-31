import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'

export function NovaMeta() {
  const navigate = useNavigate()
  return (
    <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <div className="topbar">
        <button className="topbar__back" onClick={() => navigate(-1)} aria-label="Voltar">
          <Icon name="chevron-left" size={20} />
        </button>
        <span className="topbar__title">Nova meta</span>
      </div>

      <div style={{ padding: '4px 16px 8px', flex: 1 }}>
        <label className="field">
          <span className="field__label">Objetivo</span>
          <input className="input" placeholder="Ex.: Reserva de emergência" />
        </label>

        <label className="field">
          <span className="field__label">Valor total</span>
          <div className="prefix">
            <span>R$</span>
            <input inputMode="decimal" placeholder="0,00" />
          </div>
        </label>

        <label className="field">
          <span className="field__label">Data limite</span>
          <input className="input" type="month" defaultValue="2027-12" />
        </label>
      </div>

      <div className="formbar">
        <button className="btn btn--primary" onClick={() => navigate(-1)}>
          <Icon name="check" size={19} stroke={2.4} /> Criar meta
        </button>
      </div>
    </div>
  )
}
