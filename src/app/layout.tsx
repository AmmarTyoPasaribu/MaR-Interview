import type { Metadata } from 'next'
import './globals.css'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'MaR Interview',
  description: 'Aplikasi penilaian interview kandidat.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <nav className="navbar">
          <div className="navbar-inner">
            <Link href="/" className="navbar-brand">
              <div className="brand-icon">🎯</div>
              MaR Interview
            </Link>
            <div className="navbar-actions">
              <Link href="/" className="btn btn-ghost btn-sm">Dashboard</Link>
              <Link href="/templates/new" className="btn btn-primary btn-sm">+ Buat Template</Link>
            </div>
          </div>
        </nav>
        <main>{children}</main>
        <footer style={{
          borderTop: '1px solid var(--border)',
          padding: '32px 24px',
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontSize: '0.85rem',
          marginTop: '64px'
        }}>
          <p>© 2026 MaR Interview</p>
        </footer>
      </body>
    </html>
  )
}
