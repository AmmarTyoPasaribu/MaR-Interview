-- ============================================================
-- MaR Interview Tool - Supabase SQL Migration (v3)
-- Jalankan di: Supabase Dashboard > SQL Editor
-- ============================================================

-- Drop old tables
DROP TABLE IF EXISTS session_scores CASCADE;
DROP TABLE IF EXISTS sessions CASCADE;
DROP TABLE IF EXISTS template_questions CASCADE;
DROP TABLE IF EXISTS templates CASCADE;

-- 1. templates — tambah kolom scale (5 atau 100)
CREATE TABLE templates (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  scale       INTEGER NOT NULL DEFAULT 100, -- 5 or 100
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. template_questions
CREATE TABLE template_questions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id   UUID NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  order_num     INTEGER NOT NULL DEFAULT 1,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. sessions — tambah kolom interviewer_name
CREATE TABLE sessions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id      UUID NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
  candidate_name   TEXT NOT NULL,
  interviewer_name TEXT NOT NULL DEFAULT '',
  total_score      INTEGER,
  interviewed_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. session_scores
CREATE TABLE session_scores (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id  UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES template_questions(id) ON DELETE CASCADE,
  score       INTEGER NOT NULL DEFAULT 0,
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_template_questions_template_id ON template_questions(template_id);
CREATE INDEX idx_sessions_template_id ON sessions(template_id);
CREATE INDEX idx_session_scores_session_id ON session_scores(session_id);
CREATE INDEX idx_session_scores_question_id ON session_scores(question_id);

-- RLS
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE template_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "allow_all_templates" ON templates FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_template_questions" ON template_questions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_sessions" ON sessions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_session_scores" ON session_scores FOR ALL USING (true) WITH CHECK (true);
