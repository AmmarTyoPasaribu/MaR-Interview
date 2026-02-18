import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('templates')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ templates: data })
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, description, scale, questions } = body

    if (!title) return NextResponse.json({ error: 'Judul wajib diisi' }, { status: 400 })
    if (!questions || questions.length === 0) return NextResponse.json({ error: 'Minimal 1 pertanyaan' }, { status: 400 })

    const { data: template, error: templateError } = await supabase
      .from('templates')
      .insert({ title, description, scale: scale || 100 })
      .select()
      .single()

    if (templateError) return NextResponse.json({ error: templateError.message }, { status: 500 })

    const questionsToInsert = questions.map((q: any, index: number) => ({
      template_id: template.id,
      question_text: q.question_text,
      order_num: index + 1
    }))

    const { error: questionsError } = await supabase
      .from('template_questions')
      .insert(questionsToInsert)

    if (questionsError) {
      await supabase.from('templates').delete().eq('id', template.id)
      return NextResponse.json({ error: questionsError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, id: template.id })
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
