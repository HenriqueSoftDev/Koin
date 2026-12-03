import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { CategoryIcon } from '../components/CategoryIcon'
import { InfoHint } from '../components/InfoHint'
import { formatBRL, formatDayMonth, MESES } from '../lib/format'
import { getCartao, getFatura, listCompras, recomporCompra, type Cartao, type Compra, type Fatura } from '../features/cartoes'

const hoje = new Date()

export function CartaoDetalhe() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [cartao, setCartao] = useState<Cartao | null>(null)
  const [fatura, setFatura] = useState<Fatura | null>(null)
  const [ano, setAno] = useState(hoje.getFullYear())
  const [mes, setMes] = useState(hoje.getMonth() + 1)
  const [status, setStatus] = useState<'carregando' | 'ok' | 'erro'>('carregando')
  const [compras, setCompras] = useState<Compra[]>([])
  const [recompondo, setRecompondo] = useState<string | null>(null)
  const [aviso, setAviso] = useState('')

  const carregar = useCallback(() => {
    if (!id) return
    setStatus('carregando')
    Promise.all([getCartao(id), getFatura(id, ano, mes)])
      .then(([c, f]) => {
        setCartao(c)
        setFatura(f)
        setStatus('ok')
      })
      .catch(() => setStatus('erro'))
  }, [id, ano, mes])

  useEffect(() => {
    carregar()
  }, [carregar])

  const carregarCompras = useCallback(() => {
    if (!id) return
    listCompras(id).then(setCompras).catch(() => setCompras([]))
  }, [id])

  useEffect(() => {
    carregarCompras()
  }, [carregarCompras])

  async function recompor(compraId: string) {
    if (!id) return
    setRecompondo(compraId)
    setAviso('')
    try {
      const res = await recomporCompra(id, compraId)
      carregarCompras()
      carregar() // atualiza fatura/limite do mês atual
      setAviso(res.restauradas > 0 ? `${res.restauradas} parcela(s) recomposta(s).` : 'Nada a recompor.')
    } catch {
      setAviso('Não foi possível recompor as parcelas.')
    } finally {
      setRecompondo(null)
    }
  }

  function mudarMes(delta: number) {
    const d = new Date(ano, mes - 1 + delta, 1)
    setAno(d.getFullYear())
    setMes(d.getMonth() + 1)
  }

  // Só compras com parcela faltando — as completas somem da lista.
  const comprasPendentes = compras.filter((c) => !c.completa)

  return (
    <div className="formpage" style={{ paddingBottom: 24 }}>
      <div className="topbar">
        <button className="topbar__back" onClick={() => navigate(-1)} aria-label="Voltar">
          <Icon name="chevron-left" size={20} />
        </button>
        <span className="topbar__title" style={{ flex: 1 }}>{cartao?.nome ?? 'Cartão'}</span>
        {cartao && (
          <button className="topbar__back" onClick={() => navigate(`/cartoes/${cartao.id}/editar`)} aria-label="Editar cartão">
            <Icon name="pencil" size={18} />
          </button>
        )}
      </div>

      {status === 'erro' && <div className="empty"><div className="empty__ring" /><h3>Não foi possível carregar</h3></div>}

      {cartao && (
        <div className="hero" style={{ background: cartao.cor }}>
          <div className="hero__label">Fatura de {MESES[mes - 1]}</div>
          <div className="hero__value tnum">{formatBRL(fatura?.total ?? 0)}</div>
          <div className="hero__row">
            <div><span>Fechamento</span><b>dia {cartao.diaFechamento}</b></div>
            <div><span>Vencimento</span><b>dia {cartao.diaVencimento}</b></div>
            <div><span>Limite</span><b className="tnum">{formatBRL(cartao.limite)}</b></div>
          </div>
        </div>
      )}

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
        <div className="section__title">Lançamentos da fatura</div>
        {status === 'carregando' && <div className="empty"><p>Carregando…</p></div>}
        {status === 'ok' && fatura && fatura.itens.length === 0 && (
          <div className="empty" style={{ padding: '30px 24px' }}>
            <p>Nenhum lançamento nesta fatura.</p>
          </div>
        )}
        {fatura && fatura.itens.length > 0 && (
          <div className="card card--pad">
            <div className="rows">
              {fatura.itens.map((it) => (
                <div
                  className="row"
                  key={it.id}
                  onClick={() => navigate(`/lancamentos/${it.id}/editar`)}
                  style={{ cursor: 'pointer' }}
                >
                  {it.categoria && <CategoryIcon icon={it.categoria.icon} cor={it.categoria.cor} small />}
                  <div className="row__body">
                    <div className="row__title">{it.descricao}</div>
                    <div className="row__meta">
                      {formatDayMonth(it.data)}
                      {it.parcelaAtual && it.parcelaTotal && (
                        <span className="pill pill--muted" style={{ padding: '1px 7px' }}>
                          {it.parcelaAtual}/{it.parcelaTotal}
                        </span>
                      )}
                      {it.recorrente && (
                        <span className="pill pill--muted" style={{ padding: '1px 7px' }}>assinatura</span>
                      )}
                    </div>
                  </div>
                  <div className="row__value tnum">{formatBRL(it.valor)}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {comprasPendentes.length > 0 && (
        <div className="section" style={{ paddingTop: 0 }}>
          <div className="section__title">
            Parcelas a recompor
            <InfoHint text="Compras parceladas deste cartão que estão com alguma parcela faltando (ex.: excluída por engano). Toque em “Recompor” para recriar as que faltam, com a data e o valor corretos. Compras completas não aparecem aqui." />
          </div>
          <div className="card card--pad">
            <div className="rows">
              {comprasPendentes.map((c) => (
                <div className="row" key={c.compraId}>
                  {c.categoria && <CategoryIcon icon={c.categoria.icon} cor={c.categoria.cor} small />}
                  <div className="row__body">
                    <div className="row__title">{c.descricao}</div>
                    <div className="row__meta">
                      {c.parcelasPresentes}/{c.parcelaTotal} parcelas · {formatBRL(c.valorParcela)}/mês
                      <span className="pill pill--warn" style={{ padding: '1px 7px' }}>
                        faltam {c.faltantes.length}
                      </span>
                    </div>
                  </div>
                  <button
                    className="btn btn--outline"
                    style={{ width: 'auto', padding: '8px 12px', flex: 'none' }}
                    onClick={() => recompor(c.compraId)}
                    disabled={recompondo === c.compraId}
                  >
                    {recompondo === c.compraId ? 'Recompondo…' : 'Recompor'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {aviso && (
        <div className="section" style={{ paddingTop: 0 }}>
          <span className="pill pill--pos" style={{ padding: '4px 10px' }}>
            <Icon name="check" size={13} stroke={2.6} /> {aviso}
          </span>
        </div>
      )}
    </div>
  )
}
