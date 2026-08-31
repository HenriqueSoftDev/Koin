import { useNavigate, useParams } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { formatBRL, formatDayMonth } from '../lib/format'
import { cartoes } from '../data/sample'

export function CartaoDetalhe() {
  const navigate = useNavigate()
  const { id } = useParams()
  const cartao = cartoes.find((c) => c.id === id)

  if (!cartao) {
    return (
      <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto' }}>
        <div className="topbar">
          <button className="topbar__back" onClick={() => navigate(-1)} aria-label="Voltar">
            <Icon name="chevron-left" size={20} />
          </button>
          <span className="topbar__title">Cartão</span>
        </div>
        <div className="empty">
          <p>Cartão não encontrado.</p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', paddingBottom: 24 }}>
      <div className="topbar">
        <button className="topbar__back" onClick={() => navigate(-1)} aria-label="Voltar">
          <Icon name="chevron-left" size={20} />
        </button>
        <span className="topbar__title">{cartao.nome}</span>
      </div>

      <div className="hero" style={{ background: cartao.cor }}>
        <div className="hero__label">Fatura aberta</div>
        <div className="hero__value tnum">{formatBRL(cartao.faturaAberta)}</div>
        <div className="hero__row">
          <div>
            <span>Fechamento</span>
            <b>dia {cartao.fechamento}</b>
          </div>
          <div>
            <span>Vencimento</span>
            <b>dia {cartao.vencimento}</b>
          </div>
          <div>
            <span>Limite</span>
            <b className="tnum">{formatBRL(cartao.limite)}</b>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="section__title">Lançamentos da fatura</div>
        <div className="card card--pad">
          <div className="rows">
            {cartao.itens.map((it, i) => (
              <div className="row" key={i}>
                <div className="row__body">
                  <div className="row__title">{it.descricao}</div>
                  <div className="row__meta">
                    {formatDayMonth(it.data)}
                    {it.parcela && (
                      <span className="pill pill--muted" style={{ padding: '1px 7px' }}>
                        {it.parcela.atual}/{it.parcela.total}
                      </span>
                    )}
                  </div>
                </div>
                <div className="row__value tnum">{formatBRL(it.valor)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="section">
        <button className="btn btn--outline">Ver faturas anteriores</button>
      </div>
    </div>
  )
}
