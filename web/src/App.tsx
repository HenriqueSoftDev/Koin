import { useEffect, useState } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5207'

type Health = 'checando' | 'online' | 'offline'

function App() {
  const [api, setApi] = useState<Health>('checando')
  const [db, setDb] = useState<Health>('checando')

  useEffect(() => {
    fetch(`${API_URL}/health`)
      .then((r) => setApi(r.ok ? 'online' : 'offline'))
      .catch(() => setApi('offline'))

    fetch(`${API_URL}/health/db`)
      .then((r) => setDb(r.ok ? 'online' : 'offline'))
      .catch(() => setDb('offline'))
  }, [])

  return (
    <main className="shell">
      <header>
        <span className="logo">Koin</span>
        <p className="tag">Controle financeiro pessoal</p>
      </header>

      <section className="status">
        <h2>Esqueleto andante</h2>
        <ul>
          <li>
            <span>API (.NET)</span>
            <Badge state={api} />
          </li>
          <li>
            <span>Banco (Supabase)</span>
            <Badge state={db} />
          </li>
        </ul>
        <p className="hint">API: <code>{API_URL}</code></p>
      </section>
    </main>
  )
}

function Badge({ state }: { state: Health }) {
  const label = state === 'checando' ? 'checando…' : state
  return <span className={`badge badge--${state}`}>{label}</span>
}

export default App
