import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Icon, type IconName } from '../components/Icon'
import { createCategoria, getCategoria, updateCategoria, type TipoCategoria } from '../features/categorias'
import { CORES as cores } from '../lib/cores'

const icones: IconName[] = [
  'cart', 'utensils', 'home', 'car', 'ticket', 'heart',
  'sparkles', 'book', 'wallet', 'repeat', 'chart', 'tag',
]

export function NovaCategoria() {
  const navigate = useNavigate()
  const { id } = useParams()
  const editando = !!id
  const [tipo, setTipo] = useState<TipoCategoria>('Despesa')
  const [nome, setNome] = useState('')
  const [cor, setCor] = useState(cores[3])
  const [icon, setIcon] = useState<IconName>('cart')
  const [descricao, setDescricao] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    if (!id) return
    getCategoria(id)
      .then((c) => {
        setTipo(c.tipo)
        setNome(c.nome)
        setCor(c.cor)
        setIcon(c.icon as IconName)
        setDescricao(c.descricao ?? '')
      })
      .catch(() => setErro('Não foi possível carregar a categoria.'))
  }, [id])

  async function salvar() {
    if (!nome.trim()) {
      setErro('Informe o nome da categoria.')
      return
    }
    setErro('')
    setSalvando(true)
    try {
      const dados = { nome: nome.trim(), cor, icon, descricao: descricao.trim() || undefined }
      if (id) await updateCategoria(id, dados)
      else await createCategoria({ ...dados, tipo })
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
        <span className="topbar__title">{editando ? 'Editar categoria' : 'Nova categoria'}</span>
      </div>

      <div style={{ padding: '4px 16px 8px', flex: 1 }}>
        {erro && <div className="login__err" style={{ marginBottom: 14 }}>{erro}</div>}

        {!editando && (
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
        )}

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
          <Icon name="check" size={19} stroke={2.4} /> {salvando ? 'Salvando…' : editando ? 'Salvar alterações' : 'Salvar categoria'}
        </button>
      </div>
    </div>
  )
}
