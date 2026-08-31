import { useMemo, useState } from 'react'
import { CategoryIcon } from '../components/CategoryIcon'
import { Icon } from '../components/Icon'
import { formatBRL, formatDayMonth } from '../lib/format'
import { getCategoria, lancamentos, type Lancamento } from '../data/sample'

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
  if (f === 'entrada') return l.tipo === 'entrada'
  if (f === 'saida') return l.tipo === 'saida'
  return l.classe === f
}

export function Lancamentos() {
  const [filtro, setFiltro] = useState<Filtro>('todos')

  const grupos = useMemo(() => {
    const list = lancamentos.filter((l) => matches(l, filtro)).sort((a, b) => (a.data < b.data ? 1 : -1))
    const map = new Map<string, Lancamento[]>()
    for (const l of list) {
      if (!map.has(l.data)) map.set(l.data, [])
      map.get(l.data)!.push(l)
    }
    return [...map.entries()]
  }, [filtro])

  return (
    <>
      <div className="page__head">
        <h1 className="page__title">Lançamentos</h1>
        <button className="month__btn" aria-label="Filtros">
          <Icon name="filter" size={18} />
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

      {grupos.length === 0 ? (
        <div className="empty">
          <div className="empty__ring" />
          <h3>Nenhum lançamento</h3>
          <p>Nenhum lançamento neste filtro para o mês.</p>
        </div>
      ) : (
        <div className="section" style={{ paddingTop: 0 }}>
          {grupos.map(([data, itens]) => (
            <div key={data}>
              <div className="daygroup">{formatDayMonth(data)}</div>
              <div className="card card--pad">
                <div className="rows">
                  {itens.map((l) => {
                    const cat = getCategoria(l.categoriaId)
                    const entrada = l.tipo === 'entrada'
                    return (
                      <div className="row" key={l.id}>
                        {cat ? (
                          <CategoryIcon icon={cat.icon} cor={cat.cor} small />
                        ) : (
                          <span className="cat-icon cat-icon--sm" style={{ background: 'var(--c-slate)' }}>
                            <Icon name={entrada ? 'arrow-down-left' : 'arrow-up-right'} size={17} stroke={2} />
                          </span>
                        )}
                        <div className="row__body">
                          <div className="row__title">{l.descricao}</div>
                          <div className="row__meta">
                            {l.forma && <span>{l.forma}</span>}
                            {l.parcela && <span>· {l.parcela.atual}/{l.parcela.total}</span>}
                            {l.recorrente && (
                              <span className="pill pill--muted" style={{ padding: '1px 7px' }}>
                                <Icon name="repeat" size={11} /> recorrente
                              </span>
                            )}
                            {l.classe === 'fixo' && !l.pago && (
                              <span className="pill pill--warn" style={{ padding: '1px 7px' }}>
                                pendente
                              </span>
                            )}
                          </div>
                        </div>
                        <div className={`row__value tnum ${entrada ? 'money-pos' : ''}`}>
                          {entrada ? '+' : '−'} {formatBRL(l.valor)}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
