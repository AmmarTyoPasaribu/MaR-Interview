'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface LeaderboardData {
  template_title: string
  scale: number
  questions: { id: string, question_text: string }[]
  sessions: {
    id: string
    candidate_name: string
    interviewer_name: string
    total_score: number
    interviewed_at: string
    session_scores: { question_id: string, score: number, notes: string | null }[]
  }[]
}

export default function LeaderboardPage({ params }: { params: { id: string } }) {
  const { id } = params
  const [data, setData] = useState<LeaderboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`/api/templates/${id}/leaderboard`)
      .then(r => r.json())
      .then(d => {
        if (d.error) { setError(d.error); return }
        setData(d)
      })
      .catch(() => setError('Gagal memuat data'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="spinner spinner-dark" style={{ margin: '50px auto', display: 'block' }} />
  if (error || !data) return (
    <div className="container" style={{ paddingTop: '40px' }}>
      <Link href="/" className="btn btn-ghost btn-sm" style={{ marginBottom: '16px' }}>← Dashboard</Link>
      <div className="alert alert-error">{error || 'Data tidak ditemukan'}</div>
    </div>
  )

  const maxTotal = data.questions.length * data.scale

  return (
    <div style={{ paddingTop: '40px', paddingBottom: '60px', padding: '40px 24px 60px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <Link href={`/templates/${id}`} className="btn btn-ghost btn-sm" style={{ marginBottom: '16px' }}>
          ← Kembali ke Template
        </Link>

        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>🏆 Leaderboard</h1>
            <p style={{ color: 'var(--text-muted)' }}>
              Ranking kandidat — <strong>{data.template_title}</strong>
            </p>
            <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
              <span className="badge badge-amber">Skala 0–{data.scale}</span>
              <span className="badge badge-blue">Max Total: {maxTotal}</span>
            </div>
          </div>
          <div className="card" style={{ padding: '12px 20px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-dark)' }}>{data.sessions.length}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Kandidat</div>
          </div>
        </header>

        {data.sessions.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-icon">🏆</div>
            <h3>Belum ada data</h3>
            <p>Belum ada kandidat yang dinilai untuk interview ini.</p>
          </div>
        ) : (
          <div className="card" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
              <thead>
                <tr style={{ background: 'var(--bg-secondary)', borderBottom: '2px solid var(--border)' }}>
                  <th style={{ padding: '14px 20px', textAlign: 'left', width: '50px' }}>#</th>
                  <th style={{ padding: '14px 20px', textAlign: 'left' }}>Kandidat</th>
                  <th style={{ padding: '14px 20px', textAlign: 'left' }}>Interviewer</th>
                  <th style={{ padding: '14px 20px', textAlign: 'center' }}>Total Skor</th>
                  {data.questions.map((q, i) => (
                    <th key={q.id} style={{ padding: '10px 12px', textAlign: 'center', fontSize: '0.8rem', fontWeight: 600 }}>
                      Q{i + 1}
                      <div style={{ fontSize: '0.7rem', fontWeight: 400, color: 'var(--text-muted)' }}>/{data.scale}</div>
                    </th>
                  ))}
                  <th style={{ padding: '14px 20px', textAlign: 'center', fontSize: '0.85rem' }}>Tanggal</th>
                </tr>
              </thead>
              <tbody>
                {data.sessions.map((s, idx) => {
                  const isTop = idx === 0
                  const pct = maxTotal > 0 ? (s.total_score / maxTotal) * 100 : 0
                  return (
                    <tr key={s.id} style={{
                      borderBottom: '1px solid var(--border)',
                      background: isTop ? 'var(--accent-subtle)' : 'transparent'
                    }}>
                      <td style={{ padding: '14px 20px', fontWeight: 700, fontSize: '1.1rem' }}>
                        {isTop ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}
                      </td>
                      <td style={{ padding: '14px 20px', fontWeight: 600 }}>{s.candidate_name}</td>
                      <td style={{ padding: '14px 20px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{s.interviewer_name}</td>
                      <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                        <div>
                          <span className="badge badge-amber" style={{ fontSize: '1rem', padding: '4px 14px' }}>
                            {s.total_score}
                          </span>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                            {pct.toFixed(0)}%
                          </div>
                        </div>
                      </td>
                      {data.questions.map(q => {
                        const sc = s.session_scores.find(x => x.question_id === q.id)
                        const pctQ = sc ? (sc.score / data.scale) * 100 : 0
                        return (
                          <td key={q.id} style={{ padding: '12px', textAlign: 'center' }}>
                            {sc ? (
                              <span style={{
                                fontWeight: 600,
                                color: pctQ >= 80 ? '#16a34a' : pctQ <= 40 ? '#dc2626' : 'var(--text-primary)'
                              }}>
                                {sc.score}
                              </span>
                            ) : '-'}
                          </td>
                        )
                      })}
                      <td style={{ padding: '14px 20px', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        {new Date(s.interviewed_at).toLocaleDateString('id-ID')}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Question legend */}
        <div style={{ marginTop: '28px' }}>
          <h3 style={{ fontSize: '0.95rem', marginBottom: '12px', color: 'var(--text-muted)' }}>Keterangan Pertanyaan</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '10px' }}>
            {data.questions.map((q, i) => (
              <div key={q.id} className="card" style={{ padding: '10px 14px', fontSize: '0.88rem' }}>
                <strong style={{ color: 'var(--accent-dark)' }}>Q{i + 1}:</strong> {q.question_text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
