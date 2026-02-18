import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const { id } = params
  
  try {
    // Get template details (including scale)
    const { data: template, error: templateError } = await supabase
      .from('templates')
      .select('title, scale')
      .eq('id', id)
      .single()

    if (templateError || !template) {
      return NextResponse.json({ error: 'Template tidak ditemukan' }, { status: 404 })
    }

    // Get all sessions (candidates) related to this template
    const { data: sessions, error: sessionsError } = await supabase
      .from('sessions')
      .select(`
        id,
        candidate_name,
        interviewer_name,
        total_score,
        interviewed_at,
        session_scores (
          question_id,
          score,
          notes
        )
      `)
      .eq('template_id', id)
      .not('total_score', 'is', null)
      .order('total_score', { ascending: false })

    if (sessionsError) {
      return NextResponse.json({ error: 'Gagal memuat leaderboard' }, { status: 500 })
    }

    // Get questions
    const { data: questions, error: questionsError } = await supabase
      .from('template_questions')
      .select('id, question_text, order_num')
      .eq('template_id', id)
      .order('order_num', { ascending: true })

    if (questionsError) {
      return NextResponse.json({ error: 'Gagal memuat pertanyaan' }, { status: 500 })
    }

    return NextResponse.json({ 
      template_title: template.title,
      scale: template.scale,
      sessions,
      questions
    })
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
