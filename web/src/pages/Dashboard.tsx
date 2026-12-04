import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DonutChart } from '../components/DonutChart'
import { CategoryIcon } from '../components/CategoryIcon'
import { Icon } from '../components/Icon'
import { InfoHint } from '../components/InfoHint'
import { formatBRL, MESES } from '../lib/format'
import { getDashboard, type Dashboard as DashboardData } from '../features/dashboard'
import { formaLabel, setPago } from '../features/lancamentos'
import { listCartoes, type Cartao } from '../features/cartoes'

const hoje = new Date()

export function Dashboard() {
  const navigate = useNavigate()
  const [ano, setAno] = useState(hoje.getFullYear())
  const [mes, setMes] = useState(hoje.getMonth() + 1) // 1-12
  const [data, setData] = useState<DashboardData | null>(null)
  const [cartoes, setCartoes] = useState<Cartao[]>([])
  const [status, setStatus] = useState<'carregando' | 'ok' | 'erro'>('carregando')
  const [grupo, setGrupo] = useState<'categoria' | 'forma'>('categoria')

  const carregar = useCallback(() => {
    setStatus('carregando')
    getDashboard(ano, mes)
      .then((d) => {
        setData(d)
        setStatus('ok')
      })
      .catch(() => setStatus('erro'))
  }, [ano, mes])

  useEffect(() => {
    listCartoes().then(setCartoes).catch(() => setCartoes([]))
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  function mudarMes(delta: number) {
    const d = new Date(ano, mes - 1 + delta, 1)
    setAno(d.getFullYear())
    setMes(d.getMonth() + 1)
  }

  async function alternarPago(id: string, atual: boolean) {
    try {
      await setPago(id, !atual)
      carregar()
    } catch {
      /* mantém estado atual */
    }
  }

  const maxForma = Math.max(...(data?.porForma.map((f) => f.total) ?? [0]), 1)
  const fixosPagos = data?.fixos.filter((f) => f.pago).length ?? 0
  const semMovimento = status === 'ok' && data && data.receitas === 0 && data.gastos === 0

  // Rosca de gastos: alterna entre agrupar por categoria ou por forma de pagamento.
  const formaCores: Record<string, string> = {
    Pix: 'var(--c-teal)', Debito: 'var(--c-blue)', Dinheiro: 'var(--c-green)', Cartao: 'var(--c-purple)',
  }
  const donutData =
    grupo === 'categoria'
      ? (data?.porCategoria ?? []).map((c) => ({ nome: c.nome, cor: c.cor, total: c.total }))
      : (data?.porForma ?? []).map((f) => ({ nome: formaLabel[f.forma], cor: formaCores[f.forma] ?? 'var(--c-slate)', total: f.total }))
  const totalDonut = donutData.reduce((s, d) => s + d.total, 0)

  return (
    <>
      <div className="page__head" style={{ paddingBottom: 0 }}>
        <span className="page__eyebrow">Resumo do mês</span>
      </div>

      <div className="month" style={{ paddingTop: 8 }}>
        <button className="month__btn" onClick={() => mudarMes(-1)} aria-label="Mês anterior">
          <Icon name="chevron-left" size={18} />
        </button>
        <span className="month__label">{MESES[mes - 1]} {ano}</span>
        <button className="month__btn" onClick={() => mudarMes(1)} aria-label="Próximo mês">
          <Icon name="chevron-right" size={18} />
        </button>
      </div>

      {status === 'carregando' && <div className="empty"><p>Carregando…</p></div>}

      {status === 'erro' && (
        <div className="empty">
          <div className="empty__ring" />
          <h3>Não foi possível carregar</h3>
          <p>Verifique sua conexão e tente de novo.</p>
          <button className="btn btn--outline" style={{ maxWidth: 200, margin: '16px auto 0' }} onClick={carregar}>
            Tentar novamente
          </button>
        </div>
      )}

      {status === 'ok' && data && (
        <>
          <div className="sumcards">
            <div className="sumcard sumcard--hero">
              <div className="sumcard__lbl"><span className="sumcard__ic"><Icon name="wallet" size={16} /></span>Saldo do mês</div>
              <div className="sumcard__val tnum">{formatBRL(data.saldo)}</div>
              <div className="sumcard__sub">Receitas − gastos do mês</div>
            </div>
            <div className="sumcard">
              <div className="sumcard__lbl"><span className="sumcard__ic" style={{ color: 'var(--pos)' }}><Icon name="arrow-down-left" size={16} /></span>Receitas</div>
              <div className="sumcard__val tnum money-pos">{formatBRL(data.receitas)}</div>
            </div>
            <div className="sumcard">
              <div className="sumcard__lbl"><span className="sumcard__ic" style={{ color: 'var(--neg)' }}><Icon name="arrow-up-right" size={16} /></span>Gastos</div>
              <div className="sumcard__val tnum">{formatBRL(data.gastos)}</div>
            </div>
            <div className="sumcard">
              <div className="sumcard__lbl"><span className="sumcard__ic" style={{ color: 'var(--c-purple)' }}><Icon name="card" size={16} /></span>Fatura cartão</div>
              <div className="sumcard__val tnum">{formatBRL(data.totalCartao)}</div>
            </div>
          </div>

          {semMovimento ? (
            <div className="empty">
              <div className="empty__ring" />
              <h3>Sem lançamentos</h3>
              <p>Toque no “+” para registrar o primeiro lançamento do mês.</p>
            </div>
          ) : (
            <div className="dash-grid">
              <div className="dash-col">
              {donutData.length > 0 && (
                <div className="section">
                  <div className="section__head">
                    <div className="section__title">
                      Gastos por {grupo === 'categoria' ? 'categoria' : 'forma'}
                      <InfoHint text="Distribuição das suas saídas do mês. Use o filtro para agrupar por categoria ou por forma de pagamento; passe o mouse (ou toque) numa fatia para ver o valor exato." />
                    </div>
                    <div className="seg-mini" role="group" aria-label="Agrupar por">
                      <button className={grupo === 'categoria' ? 'is-active' : ''} onClick={() => setGrupo('categoria')}>Categoria</button>
                      <button className={grupo === 'forma' ? 'is-active' : ''} onClick={() => setGrupo('forma')}>Forma</button>
                    </div>
                  </div>
                  <div className="card card--pad">
                    <DonutChart data={donutData} centerLabel="Total" centerValue={formatBRL(totalDonut)} />
                    <div className="legend">
                      {donutData.map((c) => (
                        <div className="legend__item" key={c.nome}>
                          <span className="dot" style={{ background: c.cor }} />
                          <span className="legend__name">{c.nome}</span>
                          <span className="legend__val tnum">{formatBRL(c.total)}</span>
                          <span className="legend__pct tnum">{totalDonut > 0 ? Math.round((c.total / totalDonut) * 100) : 0}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              </div>

              <div className="dash-col">
              {cartoes.length > 0 && (
                <div className="section">
                  <div className="section__title">
                    Cartões
                    <InfoHint text="Fatura em aberto de cada cartão e quanto do limite já foi usado (a barra). Toque num cartão para ver a fatura detalhada e as compras parceladas." />
                  </div>
                  <div className="card card--pad">
                    <div className="rows">
                      {cartoes.map((c) => {
                        const usado = c.limite > 0 ? (c.limiteUsado / c.limite) * 100 : 0
                        return (
                          <button
                            className="row"
                            key={c.id}
                            onClick={() => navigate(`/cartoes/${c.id}`)}
                            style={{ width: '100%', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                          >
                            <CategoryIcon icon="card" cor={c.cor} small />
                            <div className="row__body">
                              <div className="row__title">{c.nome}</div>
                              <div className="hbar__track" style={{ marginTop: 6 }}>
                                <div className="hbar__fill" style={{ width: `${Math.min(usado, 100)}%`, background: c.cor }} />
                              </div>
                            </div>
                            <div className="row__value tnum">{formatBRL(c.faturaAberta)}</div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}

              {data.fixos.length > 0 && (
                <div className="section">
                  <div className="section__title">
                    Contas fixas · {fixosPagos}/{data.fixos.length} pagas
                    <InfoHint text="Suas despesas fixas do mês (aluguel, assinaturas, contas). O contador mostra quantas já foram pagas; toque no selo Pago/Pendente para alternar o status." />
                  </div>
                  <div className="card card--pad">
                    <div className="rows">
                      {data.fixos.map((f) => (
                        <div
                          className="row"
                          key={f.id}
                          onClick={() => navigate(`/lancamentos/${f.id}/editar`)}
                          style={{ cursor: 'pointer' }}
                        >
                          {f.categoria && <CategoryIcon icon={f.categoria.icon} cor={f.categoria.cor} small />}
                          <div className="row__body">
                            <div className="row__title">{f.descricao}</div>
                            {f.categoria && <div className="row__meta">{f.categoria.nome}</div>}
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div className="row__value tnum">{formatBRL(f.valor)}</div>
                            <button
                              className={`pill ${f.pago ? 'pill--pos' : 'pill--warn'}`}
                              style={{ marginTop: 4, border: 'none', cursor: 'pointer' }}
                              onClick={(e) => { e.stopPropagation(); alternarPago(f.id, f.pago) }}
                            >
                              {f.pago && <Icon name="check" size={12} stroke={2.6} />}
                              {f.pago ? 'Pago' : 'Pendente'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {data.porForma.length > 0 && (
                <div className="section">
                  <div className="section__title">
                    Por forma de pagamento
                    <InfoHint text="Total das saídas do mês agrupado por forma de pagamento (Pix, débito, dinheiro, cartão). A barra é proporcional à maior forma, ajudando a comparar rapidamente." />
                  </div>
                  <div className="card card--pad">
                    <div className="hbars">
                      {data.porForma.map((f) => (
                        <div key={f.forma}>
                          <div className="hbar__top">
                            <span>{formaLabel[f.forma]}</span>
                            <span className="tnum" style={{ fontWeight: 600 }}>{formatBRL(f.total)}</span>
                          </div>
                          <div className="hbar__track">
                            <div className="hbar__fill" style={{ width: `${(f.total / maxForma) * 100}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              </div>
            </div>
          )}
        </>
      )}
    </>
  )
}
