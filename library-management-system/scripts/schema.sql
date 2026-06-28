-- ============================================================
-- Library Management System - Database Schema
-- ============================================================

-- Create ENUM for user roles
CREATE TYPE user_role AS ENUM ('librarian', 'member');

-- ============================================================
-- USERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(255) UNIQUE NOT NULL,
  password    VARCHAR(255) NOT NULL,
  role        user_role NOT NULL DEFAULT 'member',
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================
-- BOOKS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS books (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title              VARCHAR(255) NOT NULL,
  author             VARCHAR(255) NOT NULL,
  isbn               VARCHAR(20) UNIQUE NOT NULL,
  category           VARCHAR(100) NOT NULL,
  quantity           INTEGER NOT NULL CHECK (quantity >= 0),
  available_quantity INTEGER NOT NULL CHECK (available_quantity >= 0),
  created_at         TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at         TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT available_lte_quantity CHECK (available_quantity <= quantity)
);

-- ============================================================
-- BORROWINGS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS borrowings (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  book_id      UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  borrowed_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  returned_at  TIMESTAMP WITH TIME ZONE,
  status       VARCHAR(20) NOT NULL DEFAULT 'borrowed' CHECK (status IN ('borrowed', 'returned'))
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_borrowings_user_id ON borrowings(user_id);
CREATE INDEX IF NOT EXISTS idx_borrowings_book_id ON borrowings(book_id);
CREATE INDEX IF NOT EXISTS idx_borrowings_status ON borrowings(status);

-- ============================================================
-- TRIGGER: Auto-update updated_at timestamps
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_books_updated_at
  BEFORE UPDATE ON books
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- SEED: Default Librarian Account
-- Password: librarian123 (bcrypt hashed)
-- Change this password immediately in production!
-- ============================================================
INSERT INTO users (name, email, password, role)
VALUES (
  'Head Librarian',
  'librarian@library.com',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQyCgBCjJL3Q.3x2GZhFH2Saa',
  'librarian'
) ON CONFLICT (email) DO NOTHING;

-- ============================================================
-- SEED: Sample Books
-- ============================================================
INSERT INTO books (title, author, isbn, category, quantity, available_quantity) VALUES
  ('The Great Gatsby',        'F. Scott Fitzgerald', '978-0-7432-7356-5', 'Fiction',           5, 5),
  ('To Kill a Mockingbird',   'Harper Lee',          '978-0-06-112008-4', 'Fiction',           4, 4),
  ('1984',                    'George Orwell',       '978-0-452-28423-4', 'Dystopian Fiction', 6, 6),
  ('Clean Code',              'Robert C. Martin',    '978-0-13-235088-4', 'Technology',        3, 3),
  ('The Pragmatic Programmer','David Thomas',        '978-0-13-595705-9', 'Technology',        2, 2)
ON CONFLICT (isbn) DO NOTHING;
