import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const { id } = params
  
  try {
    const { data: session, error: sessionError } = await supabase
      .from('sessions')
      .select('*, templates(*)')
      .eq('id', id)
      .single()

    if (sessionError || !session) {
      return NextResponse.json({ error: 'Sesi tidak ditemukan' }, { status: 404 })
    }

    const { data: questions, error: questionsError } = await supabase
      .from('template_questions')
      .select('*')
      .eq('template_id', session.template_id)
      .order('order_num', { ascending: true })

    if (questionsError) {
      return NextResponse.json({ error: 'Gagal memuat pertanyaan' }, { status: 500 })
    }

    return NextResponse.json({ session, questions })
  } catch (err) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
