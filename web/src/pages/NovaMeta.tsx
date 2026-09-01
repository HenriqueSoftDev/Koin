import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Icon, type IconName } from '../components/Icon'
import { createMeta, getMeta, updateMeta } from '../features/metas'
import { CORES as cores } from '../lib/cores'

const icones: IconName[] = ['wallet', 'target', 'ticket', 'home', 'car', 'heart', 'book', 'sparkles']

export function NovaMeta() {
  const navigate = useNavigate()
  const { id } = useParams()
  const editando = !!id
  const [objetivo, setObjetivo] = useState('')
  const [valor, setValor] = useState('')
  const [dataLimite, setDataLimite] = useState('2027-12')
  const [cor, setCor] = useState(cores[0])
  const [icon, setIcon] = useState<IconName>('wallet')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    if (!id) return
    getMeta(id)
      .then((m) => {
        setObjetivo(m.objetivo)
        setValor(String(m.valorTotal).replace('.', ','))
        setDataLimite(m.dataLimite.slice(0, 7)) // yyyy-mm
        setCor(m.cor)
        setIcon(m.icon as IconName)
      })
      .catch(() => setErro('Não foi possível carregar a meta.'))
  }, [id])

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
      const dados = {
        objetivo: objetivo.trim(),
        cor,
        icon,
        valorTotal: valorNum,
        dataLimite: `${dataLimite}-01`, // input month -> yyyy-mm-01
      }
      if (id) await updateMeta(id, dados)
      else await createMeta(dados)
      navigate(id ? `/metas/${id}` : '/metas')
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
        <span className="topbar__title">{editando ? 'Editar meta' : 'Nova meta'}</span>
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
          <Icon name="check" size={19} stroke={2.4} /> {salvando ? 'Salvando…' : editando ? 'Salvar alterações' : 'Criar meta'}
        </button>
      </div>
    </div>
  )
}
