import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Template = {
  id: string
  title: string
  description: string
  scale: 5 | 100
  created_at: string
}

export type TemplateQuestion = {
  id: string
  template_id: string
  question_text: string
  order_num: number
  created_at: string
}

export type Session = {
  id: string
  template_id: string
  candidate_name: string
  interviewer_name: string
  total_score: number | null
  interviewed_at: string
}

export type SessionScore = {
  id: string
  session_id: string
  question_id: string
  score: number
  notes: string | null
  created_at: string
}
