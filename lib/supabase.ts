import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase URL and Anon Key must be provided via environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface BeatPattern {
  id?: string
  name: string
  kick: boolean[]
  snare: boolean[]
  hihat: boolean[]
  cymbal: boolean[]
  tempo?: number
  created_at?: string
  updated_at?: string
}

