-- =======================================================
-- SUPABASE SCHEMA & INITIAL DATA FOR MY PORTFOLIO
-- Jalankan query ini di SQL Editor di dashboard Supabase Anda
-- =======================================================

-- 1. Table Profile
CREATE TABLE IF NOT EXISTS profile (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  title_id TEXT NOT NULL,
  title_en TEXT NOT NULL,
  bio_id TEXT NOT NULL,
  bio_en TEXT NOT NULL,
  avatar_url TEXT DEFAULT '',
  email TEXT DEFAULT '',
  github_url TEXT DEFAULT '',
  linkedin_url TEXT DEFAULT '',
  cv_url TEXT DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Table Projects
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description_id TEXT NOT NULL,
  description_en TEXT NOT NULL,
  cover_url TEXT DEFAULT '',
  tech_stack TEXT[] DEFAULT '{}',
  demo_url TEXT DEFAULT '',
  repo_url TEXT DEFAULT '',
  is_featured BOOLEAN DEFAULT false,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Table Skills
CREATE TABLE IF NOT EXISTS skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id TEXT NOT NULL,
  category_en TEXT NOT NULL,
  name TEXT NOT NULL,
  level INTEGER DEFAULT 80,
  icon TEXT DEFAULT 'code',
  order_index INTEGER DEFAULT 0
);

-- 4. Table Experience
CREATE TABLE IF NOT EXISTS experience (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company TEXT NOT NULL,
  role_id TEXT NOT NULL,
  role_en TEXT NOT NULL,
  description_id TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  start_date DATE NOT NULL,
  end_date DATE,
  type TEXT NOT NULL CHECK (type IN ('work', 'education')),
  logo_url TEXT DEFAULT '',
  order_index INTEGER DEFAULT 0
);

-- Enable Row Level Security (RLS) & Allow Public Read
ALTER TABLE profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE experience ENABLE ROW LEVEL SECURITY;

-- Policies: Public Read
CREATE POLICY "Public Read Profile" ON profile FOR SELECT USING (true);
CREATE POLICY "Public Read Projects" ON projects FOR SELECT USING (true);
CREATE POLICY "Public Read Skills" ON skills FOR SELECT USING (true);
CREATE POLICY "Public Read Experience" ON experience FOR SELECT USING (true);

-- Policies: Authenticated Admin Full Access
CREATE POLICY "Admin Write Profile" ON profile FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin Write Projects" ON projects FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin Write Skills" ON skills FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin Write Experience" ON experience FOR ALL TO authenticated USING (true);

-- =======================================================
-- REALTIME BROADCAST ENABLEMENT
-- Aktifkan broadcast perubahan realtime ke website
-- =======================================================
ALTER PUBLICATION supabase_realtime ADD TABLE profile;
ALTER PUBLICATION supabase_realtime ADD TABLE projects;
ALTER PUBLICATION supabase_realtime ADD TABLE skills;
ALTER PUBLICATION supabase_realtime ADD TABLE experience;
