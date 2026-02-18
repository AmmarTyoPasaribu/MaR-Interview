'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import type { Template, TemplateQuestion } from '@/lib/supabase'

export default function TemplateDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const { id } = params
  const [template, setTemplate] = useState<Template | null>(null)
  const [questions, setQuestions] = useState<TemplateQuestion[]>([])
  const [loading, setLoading] = useState(true)
  const [showStartModal, setShowStartModal] = useState(false)
  const [candidateName, setCandidateName] = useState('')
  const [interviewerName, setInterviewerName] = useState('')
  const [starting, setStarting] = useState(false)

  useEffect(() => {
    fetch(`/api/templates/${id}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) throw new Error(data.error)
        setTemplate(data.template)
        setQuestions(data.questions)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  const handleStartSession = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!candidateName.trim() || !interviewerName.trim()) return

    setStarting(true)
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          template_id: id,
          candidate_name: candidateName,
          interviewer_name: interviewerName,
        })
      })
      const data = await res.json()
      if (data.id) router.push(`/sessions/${data.id}`)
    } catch {
      alert('Gagal memulai sesi interview')
      setStarting(false)
    }
  }

  if (loading) return <div className="spinner spinner-dark" style={{ margin: '50px auto', display: 'block' }} />
  if (!template) return <div className="container" style={{ padding: '50px' }}>Template tidak ditemukan</div>

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px' }}>
      <Link href="/" className="btn btn-ghost btn-sm" style={{ marginBottom: '16px' }}>← Kembali ke Dashboard</Link>

      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>{template.title}</h1>
          <p style={{ color: 'var(--text-muted)' }}>{template.description || 'Tidak ada deskripsi'}</p>
          <div style={{ marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span className="badge badge-amber">{questions.length} Pertanyaan</span>
            <span className="badge badge-blue">Skala 0–{template.scale}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Link href={`/templates/${id}/leaderboard`} className="btn btn-secondary">🏆 Leaderboard</Link>
          <button onClick={() => setShowStartModal(true)} className="btn btn-primary">▶ Mulai Interview</button>
        </div>
      </header>

      <div className="card">
        <div className="card-header">
          <h2 style={{ fontSize: '1.1rem' }}>Daftar Pertanyaan</h2>
        </div>
        {questions.map((q, idx) => (
          <div key={q.id} style={{
            padding: '16px 24px',
            borderBottom: idx < questions.length - 1 ? '1px solid var(--border)' : 'none',
            display: 'flex', alignItems: 'center', gap: '16px'
          }}>
            <span style={{
              width: '28px', height: '28px', minWidth: '28px',
              background: 'var(--bg-secondary)', borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.8rem', fontWeight: 600
            }}>{idx + 1}</span>
            <span>{q.question_text}</span>
          </div>
        ))}
      </div>

      {/* Start Session Modal */}
      {showStartModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', zIndex: 1000
        }}>
          <div className="card card-body" style={{ width: '420px', maxWidth: '90%' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '20px' }}>Mulai Interview Baru</h2>
            <form onSubmit={handleStartSession}>
              <div className="form-group">
                <label className="form-label">Nama Interviewer</label>
                <input
                  type="text"
                  className="form-input"
                  value={interviewerName}
                  onChange={e => setInterviewerName(e.target.value)}
                  placeholder="Nama Anda sebagai interviewer..."
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label className="form-label">Nama Kandidat</label>
                <input
                  type="text"
                  className="form-input"
                  value={candidateName}
                  onChange={e => setCandidateName(e.target.value)}
                  placeholder="Nama kandidat yang diinterview..."
                />
              </div>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => { setShowStartModal(false); setCandidateName(''); setInterviewerName('') }} className="btn btn-ghost">Batal</button>
                <button type="submit" disabled={!candidateName.trim() || !interviewerName.trim() || starting} className="btn btn-primary">
                  {starting ? 'Memproses...' : 'Mulai'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
