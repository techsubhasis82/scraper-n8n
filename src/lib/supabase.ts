import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type ScrapedData = {
  id?: string
  url: string
  title: string
  content: string
  summary: string
  keywords: string[]
  sentiment: 'positive' | 'negative' | 'neutral'
  word_count: number
  scraped_at: string
  created_at?: string
}