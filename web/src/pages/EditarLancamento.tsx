import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { formatBRL } from '../lib/format'
import { listCategorias, type Categoria } from '../features/categorias'
import { getLancamento, setPago as apiSetPago, updateLancamento, type FormaPagamento, type Lancamento } from '../features/lancamentos'

type FormaUi = 'Pix' | 'Débito' | 'Dinheiro'
const formasUi: FormaUi[] = ['Pix', 'Débito', 'Dinheiro']
const formaApi: Record<FormaUi, FormaPagamento> = { Pix: 'Pix', Débito: 'Debito', Dinheiro: 'Dinheiro' }
const formaUiDe: Record<string, FormaUi> = { Pix: 'Pix', Debito: 'Débito', Dinheiro: 'Dinheiro' }

export function EditarLancamento() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [orig, setOrig] = useState<Lancamento | null>(null)
  const [valor, setValor] = useState('')
  const [data, setData] = useState('')
  const [descricao, setDescricao] = useState('')
  const [categoriaId, setCategoriaId] = useState('')
  const [forma, setForma] = useState<FormaUi>('Pix')
  const [pago, setPagoState] = useState(true)
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [status, setStatus] = useState<'carregando' | 'ok' | 'erro'>('carregando')

  useEffect(() => {
    if (!id) return
    listCategorias().then(setCategorias).catch(() => setCategorias([]))
    getLancamento(id)
      .then((l) => {
        setOrig(l)
        setValor(String(l.valor).replace('.', ','))
        setData(l.data)
        setDescricao(l.descricao)
        setCategoriaId(l.categoria?.id ?? '')
        if (l.formaPagamento && formaUiDe[l.formaPagamento]) setForma(formaUiDe[l.formaPagamento])
        setPagoState(l.pago)
        setStatus('ok')
      })
      .catch(() => setStatus('erro'))
  }, [id])

  const valorNum = Number(valor.replace(/\./g, '').replace(',', '.')) || 0
  const entrada = orig?.tipo === 'Entrada'
  const cats = categorias.filter((c) => c.tipo === (entrada ? 'Receita' : 'Despesa'))

  async function salvar() {
    if (!id || !orig) return
    if (valorNum <= 0) return setErro('Informe um valor maior que zero.')
    if (!descricao.trim()) return setErro('Informe a descrição.')
    setErro('')
    setSalvando(true)
    try {
      // forma: só muda em saída variável; senão mantém a original.
      const formaFinal: FormaPagamento | null =
        orig.classe === 'Variavel' ? formaApi[forma] : orig.formaPagamento
      await updateLancamento(id, {
        data,
        descricao: descricao.trim(),
        valor: valorNum,
        classe: orig.classe,
        formaPagamento: formaFinal,
        categoriaId: categoriaId || null,
      })
      if (orig.classe === 'Fixo' && pago !== orig.pago) await apiSetPago(id, pago)
      navigate(-1)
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
        <span className="topbar__title">Editar lançamento</span>
      </div>

      {status === 'carregando' && <div className="empty"><p>Carregando…</p></div>}
      {status === 'erro' && <div className="empty"><div className="empty__ring" /><h3>Não foi possível carregar</h3></div>}

      {status === 'ok' && orig && (
        <>
          <div style={{ padding: '4px 16px 8px', flex: 1 }}>
            {erro && <div className="login__err" style={{ marginBottom: 14 }}>{erro}</div>}

            <div style={{ marginBottom: 14 }}>
              <span className={`pill ${entrada ? 'pill--pos' : 'pill--neg'}`}>
                {entrada ? 'Entrada' : `Saída · ${orig.classe === 'Fixo' ? 'Fixa' : orig.classe === 'Cartao' ? 'Cartão' : 'Variável'}`}
              </span>
            </div>

            <label className="field">
              <span className="field__label">Valor</span>
              <div className="prefix">
                <span>R$</span>
                <input inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} />
              </div>
            </label>

            <div className="field-row">
              <label className="field">
                <span className="field__label">Data</span>
                <input className="input" type="date" value={data} onChange={(e) => setData(e.target.value)} />
              </label>
              <label className="field">
                <span className="field__label">Categoria</span>
                <select className="select" value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)}>
                  <option value="">Sem categoria</option>
                  {cats.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
              </label>
            </div>

            <label className="field">
              <span className="field__label">Descrição</span>
              <input className="input" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
            </label>

            {orig.classe === 'Variavel' && (
              <div className="field">
                <span className="field__label">Forma de pagamento</span>
                <div className="chips">
                  {formasUi.map((f) => (
                    <button key={f} className={`chip${forma === f ? ' is-active' : ''}`} onClick={() => setForma(f)}>{f}</button>
                  ))}
                </div>
              </div>
            )}

            {orig.classe === 'Fixo' && (
              <div className="field">
                <span className="field__label">Status</span>
                <div className="segmented">
                  <button className={`segmented__btn${pago ? ' is-active is-pos' : ''}`} onClick={() => setPagoState(true)}>Pago</button>
                  <button className={`segmented__btn${!pago ? ' is-active' : ''}`} onClick={() => setPagoState(false)}>Pendente</button>
                </div>
              </div>
            )}

            {orig.classe === 'Cartao' && orig.parcelaAtual && (
              <p className="page__sub" style={{ margin: '0 2px' }}>
                Compra no cartão · parcela {orig.parcelaAtual}/{orig.parcelaTotal}.
              </p>
            )}

            <div className="totalbar">
              <span style={{ color: 'var(--ink-2)' }}>Valor total</span>
              <b className={`tnum ${entrada ? 'money-pos' : ''}`}>{formatBRL(valorNum)}</b>
            </div>
          </div>

          <div className="formbar">
            <button className="btn btn--primary" onClick={salvar} disabled={salvando}>
              <Icon name="check" size={19} stroke={2.4} /> {salvando ? 'Salvando…' : 'Salvar alterações'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
