CREATE TABLE IF NOT EXISTS episodes (
  id text PRIMARY KEY,
  title text NOT NULL DEFAULT '',
  guest_name text NOT NULL DEFAULT '',
  youtube_url text NOT NULL,
  thumbnail_url text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT '',
  featured boolean NOT NULL DEFAULT false,
  status text NOT NULL CHECK (status IN ('draft', 'published')),
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id text PRIMARY KEY,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  reason text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL,
  status text NOT NULL CHECK (status IN ('New', 'In Progress', 'Replied', 'Archived'))
);

CREATE TABLE IF NOT EXISTS profiles (
  id text PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('guest', 'team')),
  name text NOT NULL,
  role text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  photo_url text NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS recognition (
  id text PRIMARY KEY,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  year text NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS site_settings (
  id smallint PRIMARY KEY CHECK (id = 1),
  data jsonb NOT NULL
);
