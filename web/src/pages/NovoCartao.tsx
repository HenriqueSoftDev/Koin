import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'

const dias = Array.from({ length: 28 }, (_, i) => i + 1)

export function NovoCartao() {
  const navigate = useNavigate()
  return (
    <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <div className="topbar">
        <button className="topbar__back" onClick={() => navigate(-1)} aria-label="Voltar">
          <Icon name="chevron-left" size={20} />
        </button>
        <span className="topbar__title">Novo cartão</span>
      </div>

      <div style={{ padding: '4px 16px 8px', flex: 1 }}>
        <label className="field">
          <span className="field__label">Nome do cartão</span>
          <input className="input" placeholder="Ex.: Nubank" />
        </label>

        <label className="field">
          <span className="field__label">Limite</span>
          <div className="prefix">
            <span>R$</span>
            <input inputMode="decimal" placeholder="0,00" />
          </div>
        </label>

        <div className="field-row">
          <label className="field">
            <span className="field__label">Fechamento</span>
            <select className="select" defaultValue="1">
              {dias.map((d) => (
                <option key={d} value={d}>
                  Dia {d}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field__label">Vencimento</span>
            <select className="select" defaultValue="5">
              {dias.map((d) => (
                <option key={d} value={d}>
                  Dia {d}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="page__sub" style={{ margin: '2px 2px' }}>
          Sem dados sensíveis: guardamos apenas nome, limite e datas.
        </p>
      </div>

      <div className="formbar">
        <button className="btn btn--primary" onClick={() => navigate(-1)}>
          <Icon name="check" size={19} stroke={2.4} /> Criar cartão
        </button>
      </div>
    </div>
  )
}
