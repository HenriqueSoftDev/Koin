import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'

const cores = [
  'var(--c-red)', 'var(--c-purple)', 'var(--c-indigo)', 'var(--c-blue)', 'var(--c-cyan)',
  'var(--c-teal)', 'var(--c-green)', 'var(--c-amber)', 'var(--c-pink)', 'var(--c-slate)',
]

export function NovaCategoria() {
  const navigate = useNavigate()
  const [cor, setCor] = useState(cores[3])

  return (
    <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <div className="topbar">
        <button className="topbar__back" onClick={() => navigate(-1)} aria-label="Voltar">
          <Icon name="chevron-left" size={20} />
        </button>
        <span className="topbar__title">Nova categoria</span>
      </div>

      <div style={{ padding: '4px 16px 8px', flex: 1 }}>
        <label className="field">
          <span className="field__label">Nome</span>
          <input className="input" placeholder="Ex.: Alimentação" />
        </label>

        <div className="field">
          <span className="field__label">Cor</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, paddingTop: 2 }}>
            {cores.map((c) => (
              <button
                key={c}
                onClick={() => setCor(c)}
                aria-label={`Cor ${c}`}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: c,
                  border: cor === c ? '3px solid var(--ink)' : '3px solid transparent',
                  cursor: 'pointer',
                }}
              />
            ))}
          </div>
        </div>

        <label className="field">
          <span className="field__label">Descrição (opcional)</span>
          <input className="input" placeholder="Ex.: mercado, feira, delivery…" />
        </label>
      </div>

      <div className="formbar">
        <button className="btn btn--primary" onClick={() => navigate(-1)}>
          <Icon name="check" size={19} stroke={2.4} /> Salvar categoria
        </button>
      </div>
    </div>
  )
}
