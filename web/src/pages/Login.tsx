import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function entrar(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setCarregando(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
      if (error) {
        setErro('E-mail ou senha inválidos.')
        return
      }
      navigate('/')
    } catch {
      setErro('Não foi possível entrar. Verifique sua conexão.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <form className="login" onSubmit={entrar}>
      <div className="login__brand">
        <div className="login__logo">Koin</div>
        <div className="login__tag">Controle financeiro pessoal</div>
      </div>

      {erro && <div className="login__err">{erro}</div>}

      <label className="field">
        <span className="field__label">E-mail</span>
        <input
          className="input"
          type="email"
          autoComplete="email"
          placeholder="voce@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </label>

      <label className="field">
        <span className="field__label">Senha</span>
        <input
          className="input"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          required
        />
      </label>

      <button className="btn btn--primary" type="submit" disabled={carregando} style={{ marginTop: 4 }}>
        {carregando ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  )
}
