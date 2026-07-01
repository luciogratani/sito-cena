import { createClient } from '@supabase/supabase-js'

export type Guest = {
  id: string
  name: string
  coming: boolean
  created_at?: string
}

// Progetto usa-e-getta: credenziali hardcoded (Supabase self-hosted).
// La anon key è pubblica per definizione, ok nel client.
const SUPABASE_URL = 'https://supabase.web-pr.it'
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzc0MDIwNTg4LCJleHAiOjE5MzE3MDA1ODh9.K_XEI8jtXLNl1o0iZeFleFlz0VWGYvZ78_n3-s3TIhE'

const TABLE = 'cena_guests'

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// ── API ──────────────────────────────────────────────────────
export async function listGuests(): Promise<Guest[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: true })
  if (error) throw error
  return data as Guest[]
}

export async function addGuest(
  name: string,
  coming: boolean,
): Promise<Guest> {
  const { data, error } = await supabase
    .from(TABLE)
    .insert({ name, coming })
    .select()
    .single()
  if (error) throw error
  return data as Guest
}

/** Aggiornamenti live: chiama onChange a ogni inserimento. */
export function subscribeGuests(onChange: () => void): () => void {
  const channel = supabase
    .channel('cena-guests')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: TABLE },
      onChange,
    )
    .subscribe()
  return () => {
    supabase.removeChannel(channel)
  }
}
