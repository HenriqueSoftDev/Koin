import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'

/**
 * Observa a sessão do Supabase. `loading` fica true até a primeira checagem
 * (evita piscar o login enquanto a sessão persistida é restaurada).
 */
export function useSession() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let ativo = true
    supabase.auth.getSession().then(({ data }) => {
      if (!ativo) return
      setSession(data.session)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_evento, s) => {
      setSession(s)
    })
    return () => {
      ativo = false
      sub.subscription.unsubscribe()
    }
  }, [])

  return { session, loading }
}
