-- ============================================================
-- MaR Interview Tool - Supabase SQL Migration (v5 - Fresh Start)
-- Jalankan di: Supabase Dashboard > SQL Editor
-- ============================================================

-- Drop semua tabel lama (beserta datanya)
DROP TABLE IF EXISTS session_scores CASCADE;
DROP TABLE IF EXISTS sessions CASCADE;
DROP TABLE IF EXISTS template_questions CASCADE;
DROP TABLE IF EXISTS templates CASCADE;

-- 1. templates
CREATE TABLE templates (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  description TEXT,
  scale       INT NOT NULL DEFAULT 100 CHECK (scale IN (5, 100)),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. template_questions
CREATE TABLE template_questions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id   UUID NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  order_num     INT NOT NULL DEFAULT 1,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. sessions
CREATE TABLE sessions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id      UUID NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
  candidate_name   TEXT NOT NULL,
  interviewer_name TEXT NOT NULL,
  total_score      INT,
  interviewed_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. session_scores
CREATE TABLE session_scores (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id  UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES template_questions(id) ON DELETE CASCADE,
  score       INT NOT NULL DEFAULT 0,
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index untuk performa query
CREATE INDEX idx_template_questions_template_id ON template_questions(template_id);
CREATE INDEX idx_sessions_template_id ON sessions(template_id);
CREATE INDEX idx_session_scores_session_id ON session_scores(session_id);

-- Matikan RLS (tools internal, tidak perlu row-level security)
ALTER TABLE templates DISABLE ROW LEVEL SECURITY;
ALTER TABLE template_questions DISABLE ROW LEVEL SECURITY;
ALTER TABLE sessions DISABLE ROW LEVEL SECURITY;
ALTER TABLE session_scores DISABLE ROW LEVEL SECURITY;
