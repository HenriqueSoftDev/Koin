import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'

export function NovaConta() {
  const navigate = useNavigate()
  const [tipo, setTipo] = useState<'corrente' | 'corretora'>('corrente')

  return (
    <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <div className="topbar">
        <button className="topbar__back" onClick={() => navigate(-1)} aria-label="Voltar">
          <Icon name="chevron-left" size={20} />
        </button>
        <span className="topbar__title">Nova conta</span>
      </div>

      <div style={{ padding: '4px 16px 8px', flex: 1 }}>
        <label className="field">
          <span className="field__label">Nome</span>
          <input className="input" placeholder="Ex.: Nubank, Rico…" />
        </label>

        <div className="field">
          <span className="field__label">Tipo</span>
          <div className="segmented">
            <button className={`segmented__btn${tipo === 'corrente' ? ' is-active' : ''}`} onClick={() => setTipo('corrente')}>
              Conta corrente
            </button>
            <button className={`segmented__btn${tipo === 'corretora' ? ' is-active' : ''}`} onClick={() => setTipo('corretora')}>
              Corretora
            </button>
          </div>
        </div>

        <label className="field">
          <span className="field__label">Saldo inicial</span>
          <div className="prefix">
            <span>R$</span>
            <input inputMode="decimal" placeholder="0,00" />
          </div>
        </label>
      </div>

      <div className="formbar">
        <button className="btn btn--primary" onClick={() => navigate(-1)}>
          <Icon name="check" size={19} stroke={2.4} /> Criar conta
        </button>
      </div>
    </div>
  )
}
