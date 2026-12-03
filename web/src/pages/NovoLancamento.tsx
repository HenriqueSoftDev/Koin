import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { formatBRL } from '../lib/format'
import { listCategorias, type Categoria } from '../features/categorias'
import { createLancamento, type ClasseSaida, type FormaPagamento } from '../features/lancamentos'
import { listCartoes, type Cartao } from '../features/cartoes'

type Tipo = 'entrada' | 'saida'
type ClasseUi = 'fixo' | 'variavel' | 'cartao'
type FormaUi = 'Pix' | 'Débito' | 'Dinheiro'

const formasUi: FormaUi[] = ['Pix', 'Débito', 'Dinheiro']
const classes: { key: ClasseUi; label: string }[] = [
  { key: 'fixo', label: 'Despesa fixa' },
  { key: 'variavel', label: 'Gasto variável' },
  { key: 'cartao', label: 'Cartão de crédito' },
]

const classeApi: Record<ClasseUi, ClasseSaida> = { fixo: 'Fixo', variavel: 'Variavel', cartao: 'Cartao' }
const formaApi: Record<FormaUi, FormaPagamento> = { Pix: 'Pix', Débito: 'Debito', Dinheiro: 'Dinheiro' }

function hojeIso() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function NovoLancamento() {
  const navigate = useNavigate()
  const [tipo, setTipo] = useState<Tipo>('saida')
  const [valor, setValor] = useState('')
  const [data, setData] = useState(hojeIso())
  const [descricao, setDescricao] = useState('')
  const [categoriaId, setCategoriaId] = useState('')
  const [classe, setClasse] = useState<ClasseUi>('variavel')
  const [forma, setForma] = useState<FormaUi>('Pix')
  const [pago, setPago] = useState(true)
  const [recorrente, setRecorrente] = useState(false)
  const [parcelas, setParcelas] = useState('1')
  const [cartaoId, setCartaoId] = useState('')
  const [modoCartao, setModoCartao] = useState<'parcelada' | 'assinatura'>('parcelada')

  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [cartoes, setCartoes] = useState<Cartao[]>([])
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    listCategorias().then(setCategorias).catch(() => setCategorias([]))
    listCartoes().then(setCartoes).catch(() => setCartoes([]))
  }, [])

  const valorNum = Number(valor.replace(/\./g, '').replace(',', '.')) || 0
  const cats = categorias.filter((c) => c.tipo === (tipo === 'entrada' ? 'Receita' : 'Despesa'))

  async function salvar() {
    if (valorNum <= 0) {
      setErro('Informe um valor maior que zero.')
      return
    }
    if (!descricao.trim()) {
      setErro('Informe a descrição.')
      return
    }
    if (tipo === 'saida' && classe === 'cartao' && !cartaoId) {
      setErro('Selecione o cartão.')
      return
    }
    setErro('')
    setSalvando(true)
    try {
      const saida = tipo === 'saida'
      const cartao = saida && classe === 'cartao'
      const assinatura = cartao && modoCartao === 'assinatura'
      await createLancamento({
        data,
        descricao: descricao.trim(),
        valor: valorNum,
        tipo: saida ? 'Saida' : 'Entrada',
        classe: saida ? classeApi[classe] : null,
        formaPagamento: !saida
          ? null
          : classe === 'cartao'
            ? 'Cartao'
            : classe === 'variavel'
              ? formaApi[forma]
              : null,
        pago: !saida ? true : classe === 'fixo' ? pago : true,
        categoriaId: categoriaId || null,
        // recorrente: entrada/despesa fixa pelo toggle; no cartão, quando é assinatura.
        recorrente: !saida ? recorrente : classe === 'fixo' ? recorrente : assinatura,
        cartaoId: cartao ? cartaoId : null,
        parcelas: cartao && !assinatura ? Number(parcelas) : null,
      })
      navigate(-1)
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div className="formpage">
      <div className="topbar">
        <button className="topbar__back" onClick={() => navigate(-1)} aria-label="Voltar">
          <Icon name="chevron-left" size={20} />
        </button>
        <span className="topbar__title">Novo lançamento</span>
      </div>

      <div style={{ padding: '4px 16px 8px', flex: 1 }}>
        {erro && <div className="login__err" style={{ marginBottom: 14 }}>{erro}</div>}

        <div className="segmented" style={{ marginBottom: 18 }}>
          <button className={`segmented__btn is-pos${tipo === 'entrada' ? ' is-active' : ''}`} onClick={() => setTipo('entrada')}>
            <Icon name="arrow-down-left" size={18} /> Entrada
          </button>
          <button className={`segmented__btn is-neg${tipo === 'saida' ? ' is-active' : ''}`} onClick={() => setTipo('saida')}>
            <Icon name="arrow-up-right" size={18} /> Saída
          </button>
        </div>

        <label className="field">
          <span className="field__label">Valor</span>
          <div className="prefix">
            <span>R$</span>
            <input inputMode="decimal" placeholder="0,00" value={valor} onChange={(e) => setValor(e.target.value)} />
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
              <option value="">Selecione</option>
              {cats.map((c) => (
                <option key={c.id} value={c.id}>{c.nome}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="field">
          <span className="field__label">Descrição</span>
          <input className="input" placeholder="Ex.: Mercado, Salário…" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
        </label>

        {tipo === 'entrada' && (
          <div className="card card--pad" style={{ marginTop: 4 }}>
            <div className="toggle" style={{ padding: 0 }}>
              <div className="toggle__text">
                <b>Entrada recorrente</b>
                <p>Gera automaticamente nos próximos 12 meses (ex.: salário, adiantamento).</p>
              </div>
              <button className={`switch${recorrente ? ' is-on' : ''}`} onClick={() => setRecorrente((v) => !v)} aria-label="Entrada recorrente" />
            </div>
          </div>
        )}

        {tipo === 'saida' && (
          <>
            <div className="field">
              <span className="field__label">Tipo da saída</span>
              <div className="chips">
                {classes.map((c) => (
                  <button key={c.key} className={`chip${classe === c.key ? ' is-active' : ''}`} onClick={() => setClasse(c.key)}>
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {classe === 'fixo' && (
              <div className="card card--pad" style={{ display: 'grid', gap: 6 }}>
                <div className="field" style={{ margin: 0 }}>
                  <span className="field__label">Status</span>
                  <div className="segmented">
                    <button className={`segmented__btn${pago ? ' is-active is-pos' : ''}`} onClick={() => setPago(true)}>Pago</button>
                    <button className={`segmented__btn${!pago ? ' is-active' : ''}`} onClick={() => setPago(false)}>Pendente</button>
                  </div>
                </div>
                <div className="toggle">
                  <div className="toggle__text">
                    <b>Despesa recorrente</b>
                    <p>Repete automaticamente nos próximos 12 meses.</p>
                  </div>
                  <button className={`switch${recorrente ? ' is-on' : ''}`} onClick={() => setRecorrente((v) => !v)} aria-label="Despesa recorrente" />
                </div>
              </div>
            )}

            {classe === 'variavel' && (
              <div className="field">
                <span className="field__label">Forma de pagamento</span>
                <div className="chips">
                  {formasUi.map((f) => (
                    <button key={f} className={`chip${forma === f ? ' is-active' : ''}`} onClick={() => setForma(f)}>{f}</button>
                  ))}
                </div>
              </div>
            )}

            {classe === 'cartao' && (
              <>
                {cartoes.length === 0 ? (
                  <div className="card card--pad" style={{ background: 'var(--surface-3)', fontSize: 13, color: 'var(--ink-2)' }}>
                    Nenhum cartão cadastrado. Cadastre um em <b>Cartões</b> para lançar compras e assinaturas.
                  </div>
                ) : (
                  <>
                    <div className="field">
                      <span className="field__label">Tipo da compra</span>
                      <div className="segmented">
                        <button
                          className={`segmented__btn${modoCartao === 'parcelada' ? ' is-active' : ''}`}
                          onClick={() => setModoCartao('parcelada')}
                        >
                          À vista / parcelada
                        </button>
                        <button
                          className={`segmented__btn${modoCartao === 'assinatura' ? ' is-active' : ''}`}
                          onClick={() => setModoCartao('assinatura')}
                        >
                          Assinatura
                        </button>
                      </div>
                    </div>

                    {modoCartao === 'parcelada' ? (
                      <div className="field-row">
                        <label className="field">
                          <span className="field__label">Cartão</span>
                          <select className="select" value={cartaoId} onChange={(e) => setCartaoId(e.target.value)}>
                            <option value="">Selecione</option>
                            {cartoes.map((c) => (
                              <option key={c.id} value={c.id}>{c.nome}</option>
                            ))}
                          </select>
                        </label>
                        <label className="field">
                          <span className="field__label">Parcelas</span>
                          <select className="select" value={parcelas} onChange={(e) => setParcelas(e.target.value)}>
                            {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                              <option key={n} value={n}>{n}x</option>
                            ))}
                          </select>
                        </label>
                      </div>
                    ) : (
                      <label className="field">
                        <span className="field__label">Cartão</span>
                        <select className="select" value={cartaoId} onChange={(e) => setCartaoId(e.target.value)}>
                          <option value="">Selecione</option>
                          {cartoes.map((c) => (
                            <option key={c.id} value={c.id}>{c.nome}</option>
                          ))}
                        </select>
                      </label>
                    )}
                  </>
                )}

                {modoCartao === 'parcelada' && Number(parcelas) > 1 && valorNum > 0 && (
                  <p className="page__sub" style={{ margin: '0 2px 8px' }}>
                    {parcelas}x de {formatBRL(valorNum / Number(parcelas))} — distribuídas nas próximas faturas.
                  </p>
                )}
                {modoCartao === 'assinatura' && valorNum > 0 && (
                  <p className="page__sub" style={{ margin: '0 2px 8px' }}>
                    {formatBRL(valorNum)}/mês nos próximos 12 meses — entra na fatura de cada mês com o valor cheio.
                  </p>
                )}
              </>
            )}
          </>
        )}

        <div className="totalbar">
          <span style={{ color: 'var(--ink-2)' }}>Valor total</span>
          <b className={`tnum ${tipo === 'entrada' ? 'money-pos' : ''}`}>{formatBRL(valorNum)}</b>
        </div>
      </div>

      <div className="formbar">
        <button className="btn btn--primary" onClick={salvar} disabled={salvando}>
          <Icon name="check" size={19} stroke={2.4} /> {salvando ? 'Salvando…' : 'Salvar lançamento'}
        </button>
      </div>
    </div>
  )
}
