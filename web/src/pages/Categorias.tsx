import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { CategoryIcon } from '../components/CategoryIcon'
import { categorias } from '../data/sample'

export function Categorias() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<'despesa' | 'receita'>('despesa')
  const lista = categorias.filter((c) => c.tipo === tab)

  return (
    <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', paddingBottom: 24 }}>
      <div className="topbar">
        <button className="topbar__back" onClick={() => navigate(-1)} aria-label="Voltar">
          <Icon name="chevron-left" size={20} />
        </button>
        <span className="topbar__title">Categorias</span>
      </div>

      <div className="section" style={{ paddingTop: 4 }}>
        <div className="segmented">
          <button className={`segmented__btn${tab === 'despesa' ? ' is-active is-neg' : ''}`} onClick={() => setTab('despesa')}>
            Despesas
          </button>
          <button className={`segmented__btn${tab === 'receita' ? ' is-active is-pos' : ''}`} onClick={() => setTab('receita')}>
            Receitas
          </button>
        </div>
      </div>

      <div className="section" style={{ paddingTop: 0 }}>
        <div className="card card--pad">
          <div className="rows">
            {lista.map((c) => (
              <div className="row" key={c.id}>
                <CategoryIcon icon={c.icon} cor={c.cor} />
                <div className="row__body">
                  <div className="row__title">{c.nome}</div>
                </div>
                <Icon name="chevron-right" size={18} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="formbar">
        <button className="btn btn--primary" onClick={() => navigate('/categorias/nova')}>
          <Icon name="plus" size={19} stroke={2.3} /> Criar categoria
        </button>
      </div>
    </div>
  )
}
