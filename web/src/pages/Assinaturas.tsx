import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { CategoryIcon } from '../components/CategoryIcon'
import { useConfirm } from '../components/Confirm'
import { formatBRL } from '../lib/format'
import {
  listAssinaturas,
  reajustarAssinatura,
  editarAssinatura,
  renovarAssinatura,
  encerrarAssinatura,
  type Assinatura,
} from '../features/assinaturas'
import { listCartoes, type Cartao } from '../features/cartoes'
import { listCategorias, type Categoria } from '../features/categorias'

function mesAtualInput() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function mesAno(iso: string) {
  const [y, m] = iso.split('-')
  return `${m}/${y}`
}

export function Assinaturas() {
  const navigate = useNavigate()
  const confirm = useConfirm()
  const [itens, setItens] = useState<Assinatura[]>([])
  const [status, setStatus] = useState<'carregando' | 'ok' | 'erro'>('carregando')
  const [processando, setProcessando] = useState<string | null>(null)
  const [reajustando, setReajustando] = useState<string | null>(null)
  const [novoValor, setNovoValor] = useState('')
  const [reajusteMes, setReajusteMes] = useState(mesAtualInput())
  const [cartoes, setCartoes] = useState<Cartao[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [editando, setEditando] = useState<string | null>(null)
  const [edDescricao, setEdDescricao] = useState('')
  const [edCartao, setEdCartao] = useState('')
  const [edCategoria, setEdCategoria] = useState('')

  const carregar = useCallback(() => {
    setStatus('carregando')
    listAssinaturas()
      .then((d) => {
        setItens(d)
        setStatus('ok')
      })
      .catch(() => setStatus('erro'))
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  useEffect(() => {
    listCartoes().then(setCartoes).catch(() => setCartoes([]))
    listCategorias().then(setCategorias).catch(() => setCategorias([]))
  }, [])

  const ativas = itens.filter((a) => !a.expirada)
  const totalMensal = ativas.reduce((s, a) => s + a.valorMensal, 0)

  async function renovar(a: Assinatura) {
    setProcessando(a.recorrenciaId)
    try {
      await renovarAssinatura(a.recorrenciaId)
      carregar()
    } catch {
      /* mantém */
    } finally {
      setProcessando(null)
    }
  }

  async function encerrar(a: Assinatura) {
    const ok = await confirm({
      title: 'Encerrar assinatura',
      message: `Remover as cobranças de "${a.descricao}" a partir deste mês? O histórico dos meses anteriores é mantido.`,
      confirmLabel: 'Encerrar',
      danger: true,
    })
    if (!ok) return
    setProcessando(a.recorrenciaId)
    try {
      await encerrarAssinatura(a.recorrenciaId, `${mesAtualInput()}-01`)
      carregar()
    } catch {
      /* mantém */
    } finally {
      setProcessando(null)
    }
  }

  function abrirReajuste(a: Assinatura) {
    setEditando(null)
    setReajustando(a.recorrenciaId)
    setNovoValor(a.valorMensal.toLocaleString('pt-BR', { minimumFractionDigits: 2 }))
    setReajusteMes(mesAtualInput())
  }

  function abrirEdicao(a: Assinatura) {
    setReajustando(null)
    setEditando(a.recorrenciaId)
    setEdDescricao(a.descricao)
    setEdCartao(a.cartaoId)
    setEdCategoria(a.categoria?.id ?? '')
  }

  async function salvarEdicao(a: Assinatura) {
    const descricao = edDescricao.trim()
    if (!descricao || !edCartao) return
    setProcessando(a.recorrenciaId)
    try {
      await editarAssinatura(a.recorrenciaId, {
        descricao,
        cartaoId: edCartao,
        categoriaId: edCategoria || null,
      })
      setEditando(null)
      carregar()
    } catch {
      /* mantém */
    } finally {
      setProcessando(null)
    }
  }

  async function salvarReajuste(a: Assinatura) {
    const valor = Number(novoValor.replace(/\./g, '').replace(',', '.')) || 0
    if (valor <= 0) return
    setProcessando(a.recorrenciaId)
    try {
      await reajustarAssinatura(a.recorrenciaId, { valor, aPartirDe: `${reajusteMes}-01` })
      setReajustando(null)
      carregar()
    } catch {
      /* mantém */
    } finally {
      setProcessando(null)
    }
  }

  const btnMini = { width: 'auto', padding: '8px 12px', flex: 'none' } as const

  return (
    <>
      <div className="topbar">
        <button className="topbar__back" onClick={() => navigate('/mais')} aria-label="Voltar">
          <Icon name="chevron-left" size={20} />
        </button>
        <span className="topbar__title">Assinaturas</span>
      </div>

      {status === 'carregando' && <div className="empty"><p>Carregando…</p></div>}
      {status === 'erro' && (
        <div className="empty"><div className="empty__ring" /><h3>Não foi possível carregar</h3></div>
      )}

      {status === 'ok' && itens.length === 0 && (
        <div className="empty">
          <div className="empty__ring" />
          <h3>Nenhuma assinatura</h3>
          <p>Lance um gasto no cartão escolhendo <b>Assinatura</b> para acompanhar aqui (Netflix, TotalPass…).</p>
        </div>
      )}

      {status === 'ok' && itens.length > 0 && (
        <>
          <div className="hero">
            <div className="hero__label">Total mensal em assinaturas</div>
            <div className="hero__value tnum">{formatBRL(totalMensal)}</div>
            <div className="hero__row">
              <div>
                <span>Ativas</span>
                <b className="tnum">{ativas.length}</b>
              </div>
              <div>
                <span>Total cadastradas</span>
                <b className="tnum">{itens.length}</b>
              </div>
            </div>
          </div>

          <div className="section">
            <div className="rows" style={{ display: 'grid', gap: 12 }}>
              {itens.map((a) => (
                <div
                  className="card card--pad"
                  key={a.recorrenciaId}
                  style={a.expirada ? { border: '1px solid var(--warn)' } : undefined}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <CategoryIcon icon={a.categoria?.icon ?? 'card'} cor={a.categoria?.cor ?? a.cartaoCor} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 15 }}>{a.descricao}</div>
                      <div className="page__sub" style={{ margin: 0 }}>{a.cartaoNome}</div>
                    </div>
                    <div className="tnum" style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                      {formatBRL(a.valorMensal)}<span style={{ color: 'var(--ink-3)', fontWeight: 500 }}>/mês</span>
                    </div>
                  </div>

                  <div style={{ marginTop: 10 }}>
                    {a.expirada ? (
                      <span className="pill pill--warn">
                        <Icon name="repeat" size={12} stroke={2.4} /> Expirada — renove para continuar cobrando
                      </span>
                    ) : (
                      <span className="page__sub" style={{ margin: 0 }}>
                        Próxima cobrança em {a.proximaCobranca ? mesAno(a.proximaCobranca) : '—'} · {a.ocorrenciasRestantes} restantes
                      </span>
                    )}
                  </div>

                  {reajustando === a.recorrenciaId ? (
                    <div className="card card--pad" style={{ background: 'var(--surface-3)', marginTop: 12, display: 'grid', gap: 10 }}>
                      <div className="field-row" style={{ margin: 0 }}>
                        <div className="field" style={{ margin: 0 }}>
                          <span className="field__label">Novo valor</span>
                          <div className="prefix">
                            <span>R$</span>
                            <input inputMode="decimal" placeholder="0,00" value={novoValor} onChange={(e) => setNovoValor(e.target.value)} />
                          </div>
                        </div>
                        <label className="field" style={{ margin: 0 }}>
                          <span className="field__label">A partir de</span>
                          <input className="input" type="month" value={reajusteMes} onChange={(e) => setReajusteMes(e.target.value)} />
                        </label>
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn--outline" onClick={() => setReajustando(null)}>Cancelar</button>
                        <button className="btn btn--primary" onClick={() => salvarReajuste(a)} disabled={processando === a.recorrenciaId}>
                          {processando === a.recorrenciaId ? 'Salvando…' : 'Salvar reajuste'}
                        </button>
                      </div>
                    </div>
                  ) : editando === a.recorrenciaId ? (
                    <div className="card card--pad" style={{ background: 'var(--surface-3)', marginTop: 12, display: 'grid', gap: 10 }}>
                      <label className="field" style={{ margin: 0 }}>
                        <span className="field__label">Descrição</span>
                        <input className="input" value={edDescricao} maxLength={120} onChange={(e) => setEdDescricao(e.target.value)} />
                      </label>
                      <div className="field-row" style={{ margin: 0 }}>
                        <label className="field" style={{ margin: 0 }}>
                          <span className="field__label">Cartão</span>
                          <select className="input" value={edCartao} onChange={(e) => setEdCartao(e.target.value)}>
                            {cartoes.map((c) => (
                              <option key={c.id} value={c.id}>{c.nome}</option>
                            ))}
                          </select>
                        </label>
                        <label className="field" style={{ margin: 0 }}>
                          <span className="field__label">Categoria</span>
                          <select className="input" value={edCategoria} onChange={(e) => setEdCategoria(e.target.value)}>
                            <option value="">Sem categoria</option>
                            {categorias.map((c) => (
                              <option key={c.id} value={c.id}>{c.nome}</option>
                            ))}
                          </select>
                        </label>
                      </div>
                      <p className="page__sub" style={{ margin: 0 }}>
                        Corrige todos os meses desta assinatura. Para mudar o <b>valor</b>, use “Reajustar”.
                      </p>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn--outline" onClick={() => setEditando(null)}>Cancelar</button>
                        <button className="btn btn--primary" onClick={() => salvarEdicao(a)} disabled={processando === a.recorrenciaId || !edDescricao.trim() || !edCartao}>
                          {processando === a.recorrenciaId ? 'Salvando…' : 'Salvar alterações'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                      <button
                        className={a.expirada ? 'btn btn--primary' : 'btn btn--outline'}
                        style={btnMini}
                        onClick={() => renovar(a)}
                        disabled={processando === a.recorrenciaId}
                      >
                        {processando === a.recorrenciaId ? 'Processando…' : <><Icon name="repeat" size={15} stroke={2.2} /> Renovar +12</>}
                      </button>
                      <button className="btn btn--outline" style={btnMini} onClick={() => abrirEdicao(a)} disabled={processando === a.recorrenciaId}>
                        <Icon name="pencil" size={15} /> Editar
                      </button>
                      {!a.expirada && (
                        <button className="btn btn--outline" style={btnMini} onClick={() => abrirReajuste(a)} disabled={processando === a.recorrenciaId}>
                          <Icon name="tag" size={15} /> Reajustar
                        </button>
                      )}
                      <button className="btn btn--outline" style={{ ...btnMini, color: 'var(--neg)' }} onClick={() => encerrar(a)} disabled={processando === a.recorrenciaId}>
                        <Icon name="trash" size={15} /> Encerrar
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  )
}
