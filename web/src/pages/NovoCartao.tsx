import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { createCartao, getCartao, updateCartao } from '../features/cartoes'
import { CORES as cores } from '../lib/cores'

const dias = Array.from({ length: 28 }, (_, i) => i + 1)

export function NovoCartao() {
  const navigate = useNavigate()
  const { id } = useParams()
  const editando = !!id
  const [nome, setNome] = useState('')
  const [cor, setCor] = useState(cores[0])
  const [limite, setLimite] = useState('')
  const [fechamento, setFechamento] = useState('1')
  const [vencimento, setVencimento] = useState('5')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    if (!id) return
    getCartao(id)
      .then((c) => {
        setNome(c.nome)
        setCor(c.cor)
        setLimite(String(c.limite).replace('.', ','))
        setFechamento(String(c.diaFechamento))
        setVencimento(String(c.diaVencimento))
      })
      .catch(() => setErro('Não foi possível carregar o cartão.'))
  }, [id])

  const limiteNum = Number(limite.replace(/\./g, '').replace(',', '.')) || 0

  async function salvar() {
    if (!nome.trim()) {
      setErro('Informe o nome do cartão.')
      return
    }
    if (limiteNum <= 0) {
      setErro('Informe um limite maior que zero.')
      return
    }
    setErro('')
    setSalvando(true)
    try {
      const dados = {
        nome: nome.trim(),
        cor,
        limite: limiteNum,
        diaFechamento: Number(fechamento),
        diaVencimento: Number(vencimento),
      }
      if (id) await updateCartao(id, dados)
      else await createCartao(dados)
      navigate('/cartoes')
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
        <span className="topbar__title">{editando ? 'Editar cartão' : 'Novo cartão'}</span>
      </div>

      <div style={{ padding: '4px 16px 8px', flex: 1 }}>
        {erro && <div className="login__err" style={{ marginBottom: 14 }}>{erro}</div>}

        <label className="field">
          <span className="field__label">Nome do cartão</span>
          <input className="input" placeholder="Ex.: Nubank" value={nome} onChange={(e) => setNome(e.target.value)} />
        </label>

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
          <span className="field__label">Limite</span>
          <div className="prefix">
            <span>R$</span>
            <input inputMode="decimal" placeholder="0,00" value={limite} onChange={(e) => setLimite(e.target.value)} />
          </div>
        </label>

        <div className="field-row">
          <label className="field">
            <span className="field__label">Fechamento</span>
            <select className="select" value={fechamento} onChange={(e) => setFechamento(e.target.value)}>
              {dias.map((d) => <option key={d} value={d}>Dia {d}</option>)}
            </select>
          </label>
          <label className="field">
            <span className="field__label">Vencimento</span>
            <select className="select" value={vencimento} onChange={(e) => setVencimento(e.target.value)}>
              {dias.map((d) => <option key={d} value={d}>Dia {d}</option>)}
            </select>
          </label>
        </div>

        <p className="page__sub" style={{ margin: '2px 2px' }}>
          Sem dados sensíveis: guardamos apenas nome, limite e datas.
        </p>
      </div>

      <div className="formbar">
        <button className="btn btn--primary" onClick={salvar} disabled={salvando}>
          <Icon name="check" size={19} stroke={2.4} /> {salvando ? 'Salvando…' : editando ? 'Salvar alterações' : 'Criar cartão'}
        </button>
      </div>
    </div>
  )
}
