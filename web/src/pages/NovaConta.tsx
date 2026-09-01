import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { createConta, type TipoConta } from '../features/contas'

const cores = [
  'var(--c-purple)', 'var(--c-blue)', 'var(--c-teal)', 'var(--c-green)', 'var(--c-amber)',
  'var(--c-indigo)', 'var(--c-red)', 'var(--c-cyan)', 'var(--c-pink)', 'var(--c-slate)',
]

export function NovaConta() {
  const navigate = useNavigate()
  const [nome, setNome] = useState('')
  const [tipo, setTipo] = useState<TipoConta>('Corrente')
  const [cor, setCor] = useState(cores[0])
  const [saldo, setSaldo] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  const saldoNum = Number(saldo.replace(/\./g, '').replace(',', '.')) || 0

  async function salvar() {
    if (!nome.trim()) {
      setErro('Informe o nome da conta.')
      return
    }
    setErro('')
    setSalvando(true)
    try {
      await createConta({ nome: nome.trim(), tipo, cor, saldoInicial: saldoNum })
      navigate('/patrimonio')
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <div className="topbar">
        <button className="topbar__back" onClick={() => navigate(-1)} aria-label="Voltar">
          <Icon name="chevron-left" size={20} />
        </button>
        <span className="topbar__title">Nova conta</span>
      </div>

      <div style={{ padding: '4px 16px 8px', flex: 1 }}>
        {erro && <div className="login__err" style={{ marginBottom: 14 }}>{erro}</div>}

        <label className="field">
          <span className="field__label">Nome</span>
          <input className="input" placeholder="Ex.: Nubank, Rico…" value={nome} onChange={(e) => setNome(e.target.value)} />
        </label>

        <div className="field">
          <span className="field__label">Tipo</span>
          <div className="segmented">
            <button className={`segmented__btn${tipo === 'Corrente' ? ' is-active' : ''}`} onClick={() => setTipo('Corrente')}>
              Conta corrente
            </button>
            <button className={`segmented__btn${tipo === 'Corretora' ? ' is-active' : ''}`} onClick={() => setTipo('Corretora')}>
              Corretora
            </button>
          </div>
        </div>

        <div className="field">
          <span className="field__label">Cor</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, paddingTop: 2 }}>
            {cores.map((c) => (
              <button
                key={c}
                onClick={() => setCor(c)}
                aria-label={`Cor ${c}`}
                style={{ width: 34, height: 34, borderRadius: '50%', background: c, border: cor === c ? '3px solid var(--ink)' : '3px solid transparent', cursor: 'pointer' }}
              />
            ))}
          </div>
        </div>

        <label className="field">
          <span className="field__label">Saldo inicial</span>
          <div className="prefix">
            <span>R$</span>
            <input inputMode="decimal" placeholder="0,00" value={saldo} onChange={(e) => setSaldo(e.target.value)} />
          </div>
        </label>
      </div>

      <div className="formbar">
        <button className="btn btn--primary" onClick={salvar} disabled={salvando}>
          <Icon name="check" size={19} stroke={2.4} /> {salvando ? 'Salvando…' : 'Criar conta'}
        </button>
      </div>
    </div>
  )
}
