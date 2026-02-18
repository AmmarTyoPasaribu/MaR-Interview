import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const { id } = params

  try {
    const { data: template, error: templateError } = await supabase
      .from('templates')
      .select('*')
      .eq('id', id)
      .single()

    if (templateError || !template) {
      return NextResponse.json({ error: 'Template tidak ditemukan' }, { status: 404 })
    }

    const { data: questions, error: questionsError } = await supabase
      .from('template_questions')
      .select('*')
      .eq('template_id', id)
      .order('order_num', { ascending: true })

    if (questionsError) {
      return NextResponse.json({ error: 'Gagal memuat pertanyaan' }, { status: 500 })
    }

    return NextResponse.json({ template, questions })
  } catch (err) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
