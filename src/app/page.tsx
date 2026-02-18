'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { Template } from '@/lib/supabase'

export default function DashboardPage() {
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/templates')
      .then(r => r.json())
      .then(data => setTemplates(data.templates || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="container" style={{ paddingTop: '50px', paddingBottom: '60px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Dashboard HRD</h1>
          <p style={{ color: 'var(--text-muted)' }}>Kelola template interview dan mulai penilaian kandidat.</p>
        </div>
        <Link href="/templates/new" className="btn btn-primary">
          + Buat Template Baru
        </Link>
      </header>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px' }}>
          <div className="spinner spinner-dark" />
        </div>
      ) : templates.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-icon">📂</div>
          <h3>Belum ada template</h3>
          <p>Buat template interview pertama Anda untuk mulai menilai kandidat.</p>
          <br />
          <Link href="/templates/new" className="btn btn-secondary">
            Mulai Buat Template
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {templates.map(t => (
            <Link key={t.id} href={`/templates/${t.id}`} className="card card-body" style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
              <div style={{ marginBottom: '16px' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '8px', color: 'var(--text-primary)' }}>{t.title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {t.description || 'Tidak ada deskripsi'}
                </p>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <span>📅 {new Date(t.created_at).toLocaleDateString('id-ID')}</span>
                <span style={{ color: 'var(--accent-dark)', fontWeight: 600 }}>Lihat Detail →</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
