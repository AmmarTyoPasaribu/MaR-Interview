import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { id } = params
  
  try {
    const body = await request.json()
    const { scores, total_score } = body
    // scores = [{ question_id, score, notes }]

    if (!scores || !Array.isArray(scores)) {
      return NextResponse.json({ error: 'Data skor tidak valid' }, { status: 400 })
    }

    // Insert scores
    const scoresToInsert = scores.map((s: any) => ({
      session_id: id,
      question_id: s.question_id,
      score: s.score,
      notes: s.notes || ''
    }))

    const { error: scoresError } = await supabase
      .from('session_scores')
      .insert(scoresToInsert)

    if (scoresError) {
      return NextResponse.json({ error: scoresError.message }, { status: 500 })
    }

    // Update session total score
    const { error: updateError } = await supabase
      .from('sessions')
      .update({ total_score })
      .eq('id', id)

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
