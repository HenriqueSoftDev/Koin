import { createClient } from '@supabase/supabase-js'

// Valores reais vêm de VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY (env).
// Placeholders evitam que createClient lance erro e derrube o app quando as
// env vars ainda não foram configuradas (o login apenas falha até então).
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string) || 'https://placeholder.supabase.co'
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || 'placeholder-anon-key'

export const isSupabaseConfigured =
  !!import.meta.env.VITE_SUPABASE_URL && !!import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
})
