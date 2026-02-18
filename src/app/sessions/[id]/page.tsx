'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Session, TemplateQuestion, Template } from '@/lib/supabase'

type SessionData = Session & { templates: Template }

export default function SessionPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const { id } = params

  const [session, setSession] = useState<SessionData | null>(null)
  const [questions, setQuestions] = useState<TemplateQuestion[]>([])
  const [loading, setLoading] = useState(true)
  const [answers, setAnswers] = useState<Record<string, { score: number, notes: string }>>({})
  const [submitting, setSubmitting] = useState(false)
  const [currentIdx, setCurrentIdx] = useState(0)

  useEffect(() => {
    fetch(`/api/sessions/${id}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) throw new Error(data.error)
        setSession(data.session)
        setQuestions(data.questions)
        const init: Record<string, { score: number, notes: string }> = {}
        data.questions.forEach((q: TemplateQuestion) => {
          init[q.id] = { score: 0, notes: '' }
        })
        setAnswers(init)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  const updateAnswer = (qId: string, field: 'score' | 'notes', value: string | number) => {
    setAnswers(prev => ({ ...prev, [qId]: { ...prev[qId], [field]: value } }))
  }

  const handleSubmit = async () => {
    if (submitting) return
    if (!confirm('Selesai menilai kandidat ini?')) return

    setSubmitting(true)
    const totalScore = Object.values(answers).reduce((sum, a) => sum + a.score, 0)
    const scoresPayload = Object.entries(answers).map(([qId, ans]) => ({
      question_id: qId,
      score: ans.score,
      notes: ans.notes
    }))

    try {
      const res = await fetch(`/api/sessions/${id}/scores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scores: scoresPayload, total_score: totalScore })
      })
      if (!res.ok) throw new Error('Gagal menyimpan')
      router.push(`/templates/${session?.template_id}/leaderboard`)
    } catch {
      alert('Terjadi kesalahan saat menyimpan skor')
      setSubmitting(false)
    }
  }

  if (loading) return <div className="spinner spinner-dark" style={{ margin: '50px auto', display: 'block' }} />
  if (!session) return <div className="container">Sesi tidak ditemukan</div>

  const scale = session.templates.scale
  const currentQ = questions[currentIdx]
  const isLast = currentIdx === questions.length - 1
  const progress = ((currentIdx + 1) / questions.length) * 100
  const currentTotal = Object.values(answers).reduce((sum, a) => sum + a.score, 0)
  const maxTotal = questions.length * scale

  return (
    <div className="container" style={{ paddingTop: '30px', paddingBottom: '100px', maxWidth: '700px' }}>
      <header style={{ marginBottom: '24px', textAlign: 'center' }}>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
          Interviewer: <strong>{session.interviewer_name}</strong>
        </div>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>{session.candidate_name}</h1>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <span className="badge badge-blue">{session.templates.title}</span>
          <span className="badge badge-amber">Skala 0–{scale}</span>
        </div>
      </header>

      {/* Progress */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
          <span>Pertanyaan {currentIdx + 1} dari {questions.length}</span>
          <span style={{ fontWeight: 600 }}>Total: {currentTotal} / {maxTotal}</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Question Card */}
      <div className="card card-body animate-slide-in" key={currentQ.id}>
        <h2 style={{ fontSize: '1.3rem', lineHeight: 1.5, marginBottom: '28px' }}>
          {currentQ.question_text}
        </h2>

        {/* Score */}
        <div style={{ marginBottom: '24px' }}>
          <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span>Nilai</span>
            <span style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--accent-dark)' }}>
              {answers[currentQ.id]?.score ?? 0} / {scale}
            </span>
          </label>
          <input
            type="range"
            min="0"
            max={scale}
            step={scale === 5 ? 1 : 5}
            value={answers[currentQ.id]?.score ?? 0}
            onChange={e => updateAnswer(currentQ.id, 'score', parseInt(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--accent)' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            <span>0 (Buruk)</span>
            <span>{scale} (Sempurna)</span>
          </div>
        </div>

        {/* Notes */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Catatan <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(opsional)</span></label>
          <textarea
            className="form-textarea"
            placeholder="Catatan tentang jawaban kandidat..."
            value={answers[currentQ.id]?.notes ?? ''}
            onChange={e => updateAnswer(currentQ.id, 'notes', e.target.value)}
            rows={3}
          />
        </div>
      </div>

      {/* Navigation Bar */}
      <div style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)',
        borderTop: '1px solid var(--border)', padding: '16px 24px'
      }}>
        <div className="container" style={{ maxWidth: '700px', display: 'flex', gap: '12px' }}>
          <button
            onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
            disabled={currentIdx === 0}
            className="btn btn-secondary"
          >← Sebelumnya</button>

          {isLast ? (
            <button onClick={handleSubmit} disabled={submitting} className="btn btn-primary" style={{ flex: 1 }}>
              {submitting ? 'Menyimpan...' : '✅ Selesai & Simpan'}
            </button>
          ) : (
            <button onClick={() => setCurrentIdx(prev => Math.min(questions.length - 1, prev + 1))} className="btn btn-primary" style={{ flex: 1 }}>
              Berikutnya →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
