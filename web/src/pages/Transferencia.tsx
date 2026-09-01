import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { listContas, transferir, type Conta } from '../features/contas'

export function Transferencia() {
  const navigate = useNavigate()
  const [contas, setContas] = useState<Conta[]>([])
  const [origemId, setOrigemId] = useState('')
  const [destinoId, setDestinoId] = useState('')
  const [valor, setValor] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    listContas().then((cs) => {
      setContas(cs)
      if (cs[0]) setOrigemId(cs[0].id)
      if (cs[1]) setDestinoId(cs[1].id)
    }).catch(() => setContas([]))
  }, [])

  const valorNum = Number(valor.replace(/\./g, '').replace(',', '.')) || 0

  async function confirmar() {
    if (valorNum <= 0) {
      setErro('Informe um valor maior que zero.')
      return
    }
    if (!origemId || !destinoId) {
      setErro('Selecione as contas.')
      return
    }
    setErro('')
    setSalvando(true)
    try {
      await transferir({ origemId, destinoId, valor: valorNum })
      navigate('/patrimonio')
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível transferir.')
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
        <span className="topbar__title">Transferência</span>
      </div>

      <div style={{ padding: '4px 16px 8px', flex: 1 }}>
        {erro && <div className="login__err" style={{ marginBottom: 14 }}>{erro}</div>}

        <label className="field">
          <span className="field__label">Valor</span>
          <div className="prefix">
            <span>R$</span>
            <input inputMode="decimal" placeholder="0,00" value={valor} onChange={(e) => setValor(e.target.value)} />
          </div>
        </label>

        <label className="field">
          <span className="field__label">De</span>
          <select className="select" value={origemId} onChange={(e) => setOrigemId(e.target.value)}>
            {contas.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </label>

        <label className="field">
          <span className="field__label">Para</span>
          <select className="select" value={destinoId} onChange={(e) => setDestinoId(e.target.value)}>
            {contas.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </label>

        <div className="card card--pad" style={{ background: 'var(--surface-3)', fontSize: 12.5, color: 'var(--ink-2)' }}>
          Movimenta apenas o saldo entre contas. Não é despesa e não entra nos gastos do mês.
        </div>
      </div>

      <div className="formbar">
        <button className="btn btn--primary" onClick={confirmar} disabled={salvando}>
          <Icon name="check" size={19} stroke={2.4} /> {salvando ? 'Transferindo…' : 'Confirmar'}
        </button>
      </div>
    </div>
  )
}
