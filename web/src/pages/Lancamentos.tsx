import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CategoryIcon } from '../components/CategoryIcon'
import { Icon } from '../components/Icon'
import { formatBRL, formatDayMonth, MESES } from '../lib/format'
import { useConfirm } from '../components/Confirm'
import { deleteLancamento, formaLabel, listLancamentos, type Lancamento } from '../features/lancamentos'

type Filtro = 'todos' | 'entrada' | 'saida' | 'fixo' | 'variavel' | 'cartao'

const filtros: { key: Filtro; label: string }[] = [
  { key: 'todos', label: 'Todos' },
  { key: 'entrada', label: 'Entradas' },
  { key: 'saida', label: 'Saídas' },
  { key: 'fixo', label: 'Fixos' },
  { key: 'variavel', label: 'Variáveis' },
  { key: 'cartao', label: 'Cartão' },
]

function matches(l: Lancamento, f: Filtro): boolean {
  if (f === 'todos') return true
  if (f === 'entrada') return l.tipo === 'Entrada'
  if (f === 'saida') return l.tipo === 'Saida'
  if (f === 'fixo') return l.classe === 'Fixo'
  if (f === 'variavel') return l.classe === 'Variavel'
  if (f === 'cartao') return l.classe === 'Cartao'
  return true
}

const hoje = new Date()

export function Lancamentos() {
  const confirm = useConfirm()
  const navigate = useNavigate()
  const [ano, setAno] = useState(hoje.getFullYear())
  const [mes, setMes] = useState(hoje.getMonth() + 1)
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [itens, setItens] = useState<Lancamento[]>([])
  const [status, setStatus] = useState<'carregando' | 'ok' | 'erro'>('carregando')

  const carregar = useCallback(() => {
    setStatus('carregando')
    listLancamentos(ano, mes)
      .then((data) => {
        setItens(data)
        setStatus('ok')
      })
      .catch(() => setStatus('erro'))
  }, [ano, mes])

  useEffect(() => {
    carregar()
  }, [carregar])

  function mudarMes(delta: number) {
    const d = new Date(ano, mes - 1 + delta, 1)
    setAno(d.getFullYear())
    setMes(d.getMonth() + 1)
  }

  async function excluir(l: Lancamento) {
    const ok = await confirm({
      title: 'Excluir lançamento?',
      message: `"${l.descricao}" será removido. Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
      danger: true,
    })
    if (!ok) return
    setItens((prev) => prev.filter((x) => x.id !== l.id))
    try {
      await deleteLancamento(l.id)
    } catch {
      carregar()
    }
  }

  const grupos = useMemo(() => {
    const list = itens.filter((l) => matches(l, filtro)).sort((a, b) => (a.data < b.data ? 1 : -1))
    const map = new Map<string, Lancamento[]>()
    for (const l of list) {
      if (!map.has(l.data)) map.set(l.data, [])
      map.get(l.data)!.push(l)
    }
    return [...map.entries()]
  }, [itens, filtro])

  return (
    <>
      <div className="page__head">
        <h1 className="page__title">Lançamentos</h1>
      </div>

      <div className="month">
        <button className="month__btn" onClick={() => mudarMes(-1)} aria-label="Mês anterior">
          <Icon name="chevron-left" size={18} />
        </button>
        <span className="month__label">{MESES[mes - 1]} {ano}</span>
        <button className="month__btn" onClick={() => mudarMes(1)} aria-label="Próximo mês">
          <Icon name="chevron-right" size={18} />
        </button>
      </div>

      <div className="section" style={{ paddingTop: 0 }}>
        <div className="chips" style={{ flexWrap: 'nowrap', overflowX: 'auto', paddingBottom: 4 }}>
          {filtros.map((f) => (
            <button
              key={f.key}
              className={`chip${filtro === f.key ? ' is-active' : ''}`}
              onClick={() => setFiltro(f.key)}
              style={{ flex: 'none' }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {status === 'carregando' && <div className="empty"><p>Carregando…</p></div>}

      {status === 'erro' && (
        <div className="empty">
          <div className="empty__ring" />
          <h3>Não foi possível carregar</h3>
          <button className="btn btn--outline" style={{ maxWidth: 200, margin: '16px auto 0' }} onClick={carregar}>
            Tentar novamente
          </button>
        </div>
      )}

      {status === 'ok' && (
        grupos.length === 0 ? (
          <div className="empty">
            <div className="empty__ring" />
            <h3>Nenhum lançamento</h3>
            <p>Toque no “+” para registrar um lançamento neste mês.</p>
          </div>
        ) : (
          <div className="section" style={{ paddingTop: 0 }}>
            {grupos.map(([data, lista]) => (
              <div key={data}>
                <div className="daygroup">{formatDayMonth(data)}</div>
                <div className="card card--pad">
                  <div className="rows">
                    {lista.map((l) => {
                      const entrada = l.tipo === 'Entrada'
                      return (
                        <div
                          className="row"
                          key={l.id}
                          onClick={() => navigate(`/lancamentos/${l.id}/editar`)}
                          style={{ cursor: 'pointer' }}
                        >
                          {l.categoria ? (
                            <CategoryIcon icon={l.categoria.icon} cor={l.categoria.cor} small />
                          ) : (
                            <span className="cat-icon cat-icon--sm" style={{ background: 'var(--c-slate)' }}>
                              <Icon name={entrada ? 'arrow-down-left' : 'arrow-up-right'} size={17} stroke={2} />
                            </span>
                          )}
                          <div className="row__body">
                            <div className="row__title">{l.descricao}</div>
                            <div className="row__meta">
                              {l.formaPagamento && <span>{formaLabel[l.formaPagamento]}</span>}
                              {l.parcelaAtual && l.parcelaTotal && <span>· {l.parcelaAtual}/{l.parcelaTotal}</span>}
                              {l.recorrente && (
                                <span className="pill pill--muted" style={{ padding: '1px 7px' }}>
                                  <Icon name="repeat" size={11} /> recorrente
                                </span>
                              )}
                              {l.classe === 'Fixo' && !l.pago && (
                                <span className="pill pill--warn" style={{ padding: '1px 7px' }}>pendente</span>
                              )}
                            </div>
                          </div>
                          <div className={`row__value tnum ${entrada ? 'money-pos' : ''}`}>
                            {entrada ? '+' : '−'} {formatBRL(l.valor)}
                          </div>
                          <button className="row-del" onClick={(e) => { e.stopPropagation(); excluir(l) }} aria-label={`Excluir ${l.descricao}`}>
                            <Icon name="trash" size={17} />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </>
  )
}
