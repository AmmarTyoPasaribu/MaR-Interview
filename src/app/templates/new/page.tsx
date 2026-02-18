'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface QuestionDraft {
  id: string
  question_text: string
}

export default function CreateTemplatePage() {
  const router = useRouter()
  const [step, setStep] = useState<'scale' | 'form'>('scale')
  const [scale, setScale] = useState<5 | 100>(100)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [questions, setQuestions] = useState<QuestionDraft[]>([
    { id: '1', question_text: '' }
  ])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const addQuestion = () => {
    setQuestions([...questions, {
      id: Math.random().toString(36).substring(7),
      question_text: '',
    }])
  }

  const removeQuestion = (id: string) => {
    if (questions.length === 1) return
    setQuestions(questions.filter(q => q.id !== id))
  }

  const updateQuestion = (id: string, value: string) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, question_text: value } : q))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) { setError('Judul wajib diisi'); return }
    if (questions.some(q => !q.question_text.trim())) { setError('Semua pertanyaan wajib diisi'); return }

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          scale,
          questions: questions.map(q => ({ question_text: q.question_text }))
        })
      })

      if (!res.ok) throw new Error('Gagal membuat template')
      router.push('/')
    } catch {
      setError('Terjadi kesalahan saat menyimpan template')
    } finally {
      setLoading(false)
    }
  }

  // Step 1: Choose scale
  if (step === 'scale') {
    return (
      <div className="container" style={{ paddingTop: '80px', paddingBottom: '60px', maxWidth: '560px' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Pilih Skala Penilaian</h1>
          <p style={{ color: 'var(--text-muted)' }}>Skala ini akan dipakai untuk semua pertanyaan dalam template ini.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '32px' }}>
          {/* Scale 0-5 */}
          <button
            type="button"
            onClick={() => setScale(5)}
            className="card card-body"
            style={{
              cursor: 'pointer',
              border: `2px solid ${scale === 5 ? 'var(--accent)' : 'var(--border)'}`,
              background: scale === 5 ? 'var(--accent-subtle)' : 'var(--bg-card)',
              textAlign: 'center',
              transition: 'var(--transition)',
            }}
          >
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: scale === 5 ? 'var(--accent-dark)' : 'var(--text-primary)', marginBottom: '8px' }}>0–5</div>
            <div style={{ fontWeight: 600, marginBottom: '4px' }}>Skala Singkat</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Cocok untuk penilaian cepat</div>
            {scale === 5 && <div style={{ marginTop: '10px' }} className="badge badge-amber">✓ Dipilih</div>}
          </button>

          {/* Scale 0-100 */}
          <button
            type="button"
            onClick={() => setScale(100)}
            className="card card-body"
            style={{
              cursor: 'pointer',
              border: `2px solid ${scale === 100 ? 'var(--accent)' : 'var(--border)'}`,
              background: scale === 100 ? 'var(--accent-subtle)' : 'var(--bg-card)',
              textAlign: 'center',
              transition: 'var(--transition)',
            }}
          >
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: scale === 100 ? 'var(--accent-dark)' : 'var(--text-primary)', marginBottom: '8px' }}>0–100</div>
            <div style={{ fontWeight: 600, marginBottom: '4px' }}>Skala Detail</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Penilaian lebih granular</div>
            {scale === 100 && <div style={{ marginTop: '10px' }} className="badge badge-amber">✓ Dipilih</div>}
          </button>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button type="button" onClick={() => router.back()} className="btn btn-ghost">Batal</button>
          <button type="button" onClick={() => setStep('form')} className="btn btn-primary" style={{ flex: 1 }}>
            Lanjut →
          </button>
        </div>
      </div>
    )
  }

  // Step 2: Fill template form
  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px', maxWidth: '800px' }}>
      <header style={{ marginBottom: '24px' }}>
        <button type="button" onClick={() => setStep('scale')} className="btn btn-ghost btn-sm" style={{ marginBottom: '12px' }}>
          ← Ubah Skala
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ fontSize: '1.8rem' }}>Buat Template Interview</h1>
          <span className="badge badge-amber" style={{ fontSize: '1rem' }}>Skala 0–{scale}</span>
        </div>
        <p style={{ color: 'var(--text-muted)', marginTop: '6px' }}>Semua pertanyaan dinilai dengan skala 0–{scale}.</p>
      </header>

      <form onSubmit={handleSubmit}>
        <div className="card card-body" style={{ marginBottom: '24px' }}>
          <div className="form-group">
            <label className="form-label">Judul Template</label>
            <input
              type="text"
              className="form-input"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Contoh: Interview Java Developer Senior"
              autoFocus
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Deskripsi <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(opsional)</span></label>
            <textarea
              className="form-textarea"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Keterangan singkat tentang interview ini..."
              rows={2}
            />
          </div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Daftar Pertanyaan</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {questions.map((q, idx) => (
              <div key={q.id} className="card card-body animate-fade-in" style={{ padding: '16px 20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{
                    width: '28px', height: '28px', minWidth: '28px',
                    background: 'var(--accent-light)', color: 'var(--accent-dark)',
                    borderRadius: '50%', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700
                  }}>{idx + 1}</span>
                  <input
                    type="text"
                    className="form-input"
                    value={q.question_text}
                    onChange={e => updateQuestion(q.id, e.target.value)}
                    placeholder="Tulis pertanyaan..."
                    style={{ marginBottom: 0 }}
                  />
                  {questions.length > 1 && (
                    <button type="button" onClick={() => removeQuestion(q.id)} className="btn btn-ghost btn-sm" style={{ color: '#ef4444', minWidth: 'fit-content' }}>
                      ✕
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button type="button" onClick={addQuestion} className="btn btn-secondary btn-full" style={{ marginTop: '12px', borderStyle: 'dashed' }}>
            + Tambah Pertanyaan
          </button>
        </div>

        {error && <div className="alert alert-error" style={{ marginBottom: '20px' }}>{error}</div>}

        <div style={{ display: 'flex', gap: '12px' }}>
          <button type="button" onClick={() => router.back()} className="btn btn-ghost">Batal</button>
          <button type="submit" disabled={loading} className="btn btn-primary" style={{ flex: 1 }}>
            {loading ? 'Menyimpan...' : 'Simpan Template'}
          </button>
        </div>
      </form>
    </div>
  )
}
