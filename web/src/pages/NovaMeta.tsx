import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon, type IconName } from '../components/Icon'
import { createMeta } from '../features/metas'

const cores = [
  'var(--c-green)', 'var(--c-cyan)', 'var(--c-blue)', 'var(--c-purple)', 'var(--c-amber)',
  'var(--c-teal)', 'var(--c-red)', 'var(--c-indigo)', 'var(--c-pink)', 'var(--c-slate)',
]
const icones: IconName[] = ['wallet', 'target', 'ticket', 'home', 'car', 'heart', 'book', 'sparkles']

export function NovaMeta() {
  const navigate = useNavigate()
  const [objetivo, setObjetivo] = useState('')
  const [valor, setValor] = useState('')
  const [dataLimite, setDataLimite] = useState('2027-12')
  const [cor, setCor] = useState(cores[0])
  const [icon, setIcon] = useState<IconName>('wallet')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  const valorNum = Number(valor.replace(/\./g, '').replace(',', '.')) || 0

  async function salvar() {
    if (!objetivo.trim()) {
      setErro('Informe o objetivo.')
      return
    }
    if (valorNum <= 0) {
      setErro('Informe um valor maior que zero.')
      return
    }
    setErro('')
    setSalvando(true)
    try {
      await createMeta({
        objetivo: objetivo.trim(),
        cor,
        icon,
        valorTotal: valorNum,
        dataLimite: `${dataLimite}-01`, // input month -> yyyy-mm-01
      })
      navigate('/metas')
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
        <span className="topbar__title">Nova meta</span>
      </div>

      <div style={{ padding: '4px 16px 8px', flex: 1 }}>
        {erro && <div className="login__err" style={{ marginBottom: 14 }}>{erro}</div>}

        <label className="field">
          <span className="field__label">Objetivo</span>
          <input className="input" placeholder="Ex.: Reserva de emergência" value={objetivo} onChange={(e) => setObjetivo(e.target.value)} />
        </label>

        <label className="field">
          <span className="field__label">Valor total</span>
          <div className="prefix">
            <span>R$</span>
            <input inputMode="decimal" placeholder="0,00" value={valor} onChange={(e) => setValor(e.target.value)} />
          </div>
        </label>

        <label className="field">
          <span className="field__label">Data limite</span>
          <input className="input" type="month" value={dataLimite} onChange={(e) => setDataLimite(e.target.value)} />
        </label>

        <div className="field">
          <span className="field__label">Ícone</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingTop: 2 }}>
            {icones.map((ic) => (
              <button
                key={ic}
                onClick={() => setIcon(ic)}
                aria-label={`Ícone ${ic}`}
                style={{ width: 44, height: 44, borderRadius: 12, display: 'grid', placeItems: 'center', background: icon === ic ? cor : 'var(--surface-2)', color: icon === ic ? '#fff' : 'var(--ink-2)', border: 'none', cursor: 'pointer' }}
              >
                <Icon name={ic} size={20} stroke={1.9} />
              </button>
            ))}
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
      </div>

      <div className="formbar">
        <button className="btn btn--primary" onClick={salvar} disabled={salvando}>
          <Icon name="check" size={19} stroke={2.4} /> {salvando ? 'Salvando…' : 'Criar meta'}
        </button>
      </div>
    </div>
  )
}
