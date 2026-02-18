import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { template_id, candidate_name, interviewer_name } = body

    if (!template_id || !candidate_name || !interviewer_name) {
      return NextResponse.json({ error: 'Template ID, nama kandidat, dan nama interviewer wajib ada' }, { status: 400 })
    }

    const { data: session, error } = await supabase
      .from('sessions')
      .insert({ template_id, candidate_name, interviewer_name })
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ id: session.id })
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
