import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { apiFetch } from '../lib/api'
import { supabase } from '../lib/supabase'
import { getTheme, setTheme, type Theme } from '../lib/theme'
import { getOcultar, setOcultar } from '../lib/privacidade'

interface Me {
  userId?: string
  email?: string
  role?: string
}

export function Configuracoes() {
  const navigate = useNavigate()
  const [me, setMe] = useState<Me | null>(null)
  const [status, setStatus] = useState<'carregando' | 'ok' | 'erro'>('carregando')
  const [tema, setTemaState] = useState<Theme>(getTheme)
  const [ocultar, setOcultarState] = useState<boolean>(getOcultar)

  function alternarTema() {
    const proximo: Theme = tema === 'dark' ? 'light' : 'dark'
    setTheme(proximo)
    setTemaState(proximo)
  }
  function alternarOcultar() {
    const proximo = !ocultar
    setOcultar(proximo)
    setOcultarState(proximo)
  }

  useEffect(() => {
    apiFetch('/me')
      .then(async (r) => {
        if (!r.ok) throw new Error()
        setMe(await r.json())
        setStatus('ok')
      })
      .catch(() => setStatus('erro'))
  }, [])

  async function sair() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', paddingBottom: 24 }}>
      <div className="topbar">
        <button className="topbar__back" onClick={() => navigate(-1)} aria-label="Voltar">
          <Icon name="chevron-left" size={20} />
        </button>
        <span className="topbar__title">Configurações</span>
      </div>

      <div className="section">
        <div className="section__title">Conta</div>
        <div className="card card--pad">
          <div className="row" style={{ borderBottom: 'none' }}>
            <span className="cat-icon" style={{ background: 'var(--brand)' }}>
              <Icon name="wallet" size={19} />
            </span>
            <div className="row__body">
              <div className="row__title">{me?.email ?? (status === 'carregando' ? 'Carregando…' : 'Não autenticado')}</div>
              <div className="row__meta">
                {status === 'ok' ? (
                  <span className="pill pill--pos" style={{ padding: '1px 8px' }}>
                    <Icon name="check" size={11} stroke={2.6} /> sessão validada pela API
                  </span>
                ) : status === 'erro' ? (
                  <span className="pill pill--warn" style={{ padding: '1px 8px' }}>token não validado</span>
                ) : (
                  'verificando /me…'
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="section__title">Preferências</div>
        <div className="card card--pad">
          <div className="rows">
            <div className="row">
              <div className="row__body">
                <div className="row__title">Lançamentos recorrentes</div>
                <div className="row__meta">Gerencie as recorrências ativas</div>
              </div>
              <Icon name="chevron-right" size={18} />
            </div>
            <div className="toggle">
              <div className="toggle__text">
                <b>Tema escuro</b>
                <p>{tema === 'dark' ? 'Ativado' : 'Desativado'}</p>
              </div>
              <button
                className={`switch ${tema === 'dark' ? 'is-on' : ''}`}
                aria-label="Tema escuro"
                aria-pressed={tema === 'dark'}
                onClick={alternarTema}
              />
            </div>
            <div className="toggle">
              <div className="toggle__text">
                <b>Ocultar valores</b>
                <p>{ocultar ? 'Valores borrados' : 'Valores visíveis'}</p>
              </div>
              <button
                className={`switch ${ocultar ? 'is-on' : ''}`}
                aria-label="Ocultar valores"
                aria-pressed={ocultar}
                onClick={alternarOcultar}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="section">
        <button className="btn btn--outline" onClick={sair} style={{ color: 'var(--neg)' }}>
          <Icon name="logout" size={18} /> Sair da conta
        </button>
      </div>
    </div>
  )
}
