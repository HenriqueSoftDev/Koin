import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { InfoHint } from '../components/InfoHint'
import { useConfirm } from '../components/Confirm'
import { formatBRL, formatDayMonth } from '../lib/format'
import { addAporte, deleteAporte, getMeta, updateAporte, type Aporte, type Meta } from '../features/metas'

function hojeIso() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function MetaDetalhe() {
  const navigate = useNavigate()
  const confirm = useConfirm()
  const { id } = useParams()
  const [meta, setMeta] = useState<Meta | null>(null)
  const [status, setStatus] = useState<'carregando' | 'ok' | 'erro'>('carregando')
  const [aporteAberto, setAporteAberto] = useState(false)
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [valor, setValor] = useState('')
  const [data, setData] = useState(hojeIso())
  const [salvando, setSalvando] = useState(false)

  const carregar = useCallback(() => {
    if (!id) return
    getMeta(id)
      .then((m) => {
        setMeta(m)
        setStatus('ok')
      })
      .catch(() => setStatus('erro'))
  }, [id])

  useEffect(() => {
    carregar()
  }, [carregar])

  function abrirNovo() {
    setEditandoId(null)
    setValor('')
    setData(hojeIso())
    setAporteAberto(true)
  }

  function abrirEdicao(a: Aporte) {
    setEditandoId(a.id)
    setValor(a.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 }))
    setData(a.data.slice(0, 10))
    setAporteAberto(true)
  }

  function fecharForm() {
    setAporteAberto(false)
    setEditandoId(null)
  }

  async function registrar() {
    const valorNum = Number(valor.replace(/\./g, '').replace(',', '.')) || 0
    if (!id || valorNum <= 0) return
    setSalvando(true)
    try {
      const atualizada = editandoId
        ? await updateAporte(id, editandoId, { valor: valorNum, data })
        : await addAporte(id, { valor: valorNum, data })
      setMeta(atualizada)
      fecharForm()
    } catch {
      /* mantém */
    } finally {
      setSalvando(false)
    }
  }

  async function excluirAporte(a: Aporte) {
    if (!id) return
    const ok = await confirm({
      title: 'Excluir aporte',
      message: `Remover o aporte de ${formatBRL(a.valor)}?`,
      confirmLabel: 'Excluir',
      danger: true,
    })
    if (!ok) return
    try {
      const atualizada = await deleteAporte(id, a.id)
      setMeta(atualizada)
      if (editandoId === a.id) fecharForm()
    } catch {
      /* mantém */
    }
  }

  const pct = meta && meta.valorTotal > 0 ? Math.round((meta.aportado / meta.valorTotal) * 100) : 0

  return (
    <div className="formpage" style={{ paddingBottom: 24 }}>
      <div className="topbar">
        <button className="topbar__back" onClick={() => navigate(-1)} aria-label="Voltar">
          <Icon name="chevron-left" size={20} />
        </button>
        <span className="topbar__title" style={{ flex: 1 }}>{meta?.objetivo ?? 'Meta'}</span>
        {meta && (
          <button className="topbar__back" onClick={() => navigate(`/metas/${meta.id}/editar`)} aria-label="Editar meta">
            <Icon name="pencil" size={18} />
          </button>
        )}
      </div>

      {status === 'erro' && <div className="empty"><div className="empty__ring" /><h3>Não foi possível carregar</h3></div>}

      {meta && (
        <>
          <div className="hero" style={{ background: meta.cor }}>
            <div className="hero__label">Guardado · {pct}%</div>
            <div className="hero__value tnum">{formatBRL(meta.aportado)}</div>
            <div className="progress" style={{ background: 'rgba(255,255,255,.25)', marginTop: 14 }}>
              <div className="progress__fill" style={{ width: `${Math.min(pct, 100)}%`, background: '#fff' }} />
            </div>
            <div className="hero__row">
              <div><span>Meta</span><b className="tnum">{formatBRL(meta.valorTotal)}</b></div>
              <div><span>Faltam</span><b className="tnum">{formatBRL(Math.max(meta.valorTotal - meta.aportado, 0))}</b></div>
              <div><span>Até</span><b>{meta.dataLimite.split('-').slice(0, 2).reverse().join('/')}</b></div>
            </div>
          </div>

          <div className="section">
            {!aporteAberto ? (
              <button className="btn btn--primary" onClick={abrirNovo}>
                <Icon name="plus" size={18} stroke={2.3} /> Registrar aporte
              </button>
            ) : (
              <div className="card card--pad" style={{ display: 'grid', gap: 10 }}>
                <div className="field__label" style={{ fontWeight: 600 }}>
                  {editandoId ? 'Editar aporte' : 'Novo aporte'}
                </div>
                <div className="field-row" style={{ margin: 0 }}>
                  <div className="field" style={{ margin: 0 }}>
                    <span className="field__label">Valor</span>
                    <div className="prefix">
                      <span>R$</span>
                      <input inputMode="decimal" placeholder="0,00" value={valor} onChange={(e) => setValor(e.target.value)} />
                    </div>
                  </div>
                  <label className="field" style={{ margin: 0 }}>
                    <span className="field__label">Data</span>
                    <input className="input" type="date" value={data} onChange={(e) => setData(e.target.value)} />
                  </label>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn--outline" onClick={fecharForm}>Cancelar</button>
                  <button className="btn btn--primary" onClick={registrar} disabled={salvando}>
                    {salvando ? 'Salvando…' : editandoId ? 'Salvar alterações' : 'Salvar aporte'}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="section">
            <div className="section__title">
              Aportes
              <InfoHint text="Cada depósito que você registra para esta meta. Toque num aporte para editar o valor ou a data; use a lixeira para remover." />
            </div>
            {meta.aportes.length === 0 ? (
              <div className="empty" style={{ padding: '24px' }}><p>Nenhum aporte ainda.</p></div>
            ) : (
              <div className="card card--pad">
                <div className="rows">
                  {meta.aportes.map((a) => (
                    <div className="row" key={a.id} onClick={() => abrirEdicao(a)} style={{ cursor: 'pointer' }}>
                      <div className="row__body">
                        <div className="row__title">Aporte</div>
                        <div className="row__meta">{formatDayMonth(a.data)}</div>
                      </div>
                      <div className="row__value tnum money-pos">+ {formatBRL(a.valor)}</div>
                      <button
                        className="row-del"
                        aria-label="Excluir aporte"
                        onClick={(e) => { e.stopPropagation(); excluirAporte(a) }}
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
