import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon, type IconName } from '../components/Icon'
import { createCategoria, type TipoCategoria } from '../features/categorias'

const cores = [
  'var(--c-red)', 'var(--c-purple)', 'var(--c-indigo)', 'var(--c-blue)', 'var(--c-cyan)',
  'var(--c-teal)', 'var(--c-green)', 'var(--c-amber)', 'var(--c-pink)', 'var(--c-slate)',
]

const icones: IconName[] = [
  'cart', 'utensils', 'home', 'car', 'ticket', 'heart',
  'sparkles', 'book', 'wallet', 'repeat', 'chart', 'tag',
]

export function NovaCategoria() {
  const navigate = useNavigate()
  const [tipo, setTipo] = useState<TipoCategoria>('Despesa')
  const [nome, setNome] = useState('')
  const [cor, setCor] = useState(cores[3])
  const [icon, setIcon] = useState<IconName>('cart')
  const [descricao, setDescricao] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  async function salvar() {
    if (!nome.trim()) {
      setErro('Informe o nome da categoria.')
      return
    }
    setErro('')
    setSalvando(true)
    try {
      await createCategoria({ nome: nome.trim(), cor, icon, descricao: descricao.trim() || undefined, tipo })
      navigate('/categorias')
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
        <span className="topbar__title">Nova categoria</span>
      </div>

      <div style={{ padding: '4px 16px 8px', flex: 1 }}>
        {erro && <div className="login__err" style={{ marginBottom: 14 }}>{erro}</div>}

        <div className="field">
          <span className="field__label">Tipo</span>
          <div className="segmented">
            <button className={`segmented__btn${tipo === 'Despesa' ? ' is-active is-neg' : ''}`} onClick={() => setTipo('Despesa')}>
              Despesa
            </button>
            <button className={`segmented__btn${tipo === 'Receita' ? ' is-active is-pos' : ''}`} onClick={() => setTipo('Receita')}>
              Receita
            </button>
          </div>
        </div>

        <label className="field">
          <span className="field__label">Nome</span>
          <input className="input" placeholder="Ex.: Alimentação" value={nome} onChange={(e) => setNome(e.target.value)} />
        </label>

        <div className="field">
          <span className="field__label">Ícone</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingTop: 2 }}>
            {icones.map((ic) => (
              <button
                key={ic}
                onClick={() => setIcon(ic)}
                aria-label={`Ícone ${ic}`}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  display: 'grid',
                  placeItems: 'center',
                  background: icon === ic ? cor : 'var(--surface-2)',
                  color: icon === ic ? '#fff' : 'var(--ink-2)',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'background .15s',
                }}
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
          <input className="input" placeholder="Ex.: mercado, feira, delivery…" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
        </label>
      </div>

      <div className="formbar">
        <button className="btn btn--primary" onClick={salvar} disabled={salvando}>
          <Icon name="check" size={19} stroke={2.4} /> {salvando ? 'Salvando…' : 'Salvar categoria'}
        </button>
      </div>
    </div>
  )
}
