import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { CategoryIcon } from '../components/CategoryIcon'
import { useConfirm } from '../components/Confirm'
import { deleteCategoria, listCategorias, seedCategoriasPadrao, type Categoria } from '../features/categorias'

export function Categorias() {
  const navigate = useNavigate()
  const confirm = useConfirm()
  const [tab, setTab] = useState<'Despesa' | 'Receita'>('Despesa')
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [status, setStatus] = useState<'carregando' | 'ok' | 'erro'>('carregando')

  const carregar = useCallback(() => {
    setStatus('carregando')
    listCategorias()
      .then((data) => {
        setCategorias(data)
        setStatus('ok')
      })
      .catch(() => setStatus('erro'))
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function excluir(c: Categoria) {
    const ok = await confirm({
      title: 'Excluir categoria?',
      message: `"${c.nome}" será removida. Os lançamentos existentes ficam sem categoria.`,
      confirmLabel: 'Excluir',
      danger: true,
    })
    if (!ok) return
    setCategorias((prev) => prev.filter((x) => x.id !== c.id))
    try {
      await deleteCategoria(c.id)
    } catch {
      carregar() // desfaz o otimismo se falhar
    }
  }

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
          <button className={`segmented__btn${tab === 'Despesa' ? ' is-active is-neg' : ''}`} onClick={() => setTab('Despesa')}>
            Despesas
          </button>
          <button className={`segmented__btn${tab === 'Receita' ? ' is-active is-pos' : ''}`} onClick={() => setTab('Receita')}>
            Receitas
          </button>
        </div>
      </div>

      {status === 'carregando' && (
        <div className="empty">
          <p>Carregando…</p>
        </div>
      )}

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

      {status === 'ok' && (
        <div className="section" style={{ paddingTop: 0 }}>
          {lista.length === 0 ? (
            <div className="empty">
              <div className="empty__ring" />
              <h3>Nenhuma categoria</h3>
              <p>Crie sua primeira categoria de {tab === 'Despesa' ? 'despesa' : 'receita'}.</p>
              {categorias.length === 0 && (
                <button
                  className="btn btn--outline"
                  style={{ maxWidth: 240, margin: '16px auto 0' }}
                  onClick={() => seedCategoriasPadrao().then((data) => setCategorias(data)).catch(() => {})}
                >
                  <Icon name="sparkles" size={17} /> Criar categorias padrão
                </button>
              )}
            </div>
          ) : (
            <div className="card card--pad">
              <div className="rows">
                {lista.map((c) => (
                  <div className="row" key={c.id}>
                    <CategoryIcon icon={c.icon} cor={c.cor} />
                    <div className="row__body">
                      <div className="row__title">{c.nome}</div>
                      {c.descricao && <div className="row__meta">{c.descricao}</div>}
                    </div>
                    <button className="row-del" onClick={() => navigate(`/categorias/${c.id}/editar`)} aria-label={`Editar ${c.nome}`}>
                      <Icon name="pencil" size={17} />
                    </button>
                    <button className="row-del" onClick={() => excluir(c)} aria-label={`Excluir ${c.nome}`}>
                      <Icon name="trash" size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="formbar">
        <button className="btn btn--primary" onClick={() => navigate('/categorias/nova')}>
          <Icon name="plus" size={19} stroke={2.3} /> Criar categoria
        </button>
      </div>
    </div>
  )
}
