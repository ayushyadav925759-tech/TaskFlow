-- 001_create_users.sql
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR NOT NULL,
  role VARCHAR(10) CHECK (role IN ('admin','member')) DEFAULT 'member',
  created_at TIMESTAMP DEFAULT NOW()
);
