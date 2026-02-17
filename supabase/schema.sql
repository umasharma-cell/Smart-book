-- ============================================
-- Smart Bookmark App - Database Schema
-- Run this SQL in Supabase SQL Editor
-- ============================================

-- 1. Create bookmarks table
CREATE TABLE bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Create index for faster user-specific queries
CREATE INDEX idx_bookmarks_user_id ON bookmarks(user_id);

-- 3. Enable Row Level Security
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies

-- Policy: Users can only SELECT their own bookmarks
CREATE POLICY "Users can view own bookmarks"
ON bookmarks FOR SELECT
USING (auth.uid() = user_id);

-- Policy: Users can only INSERT bookmarks for themselves
CREATE POLICY "Users can insert own bookmarks"
ON bookmarks FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Policy: Users can only DELETE their own bookmarks
CREATE POLICY "Users can delete own bookmarks"
ON bookmarks FOR DELETE
USING (auth.uid() = user_id);

-- ============================================
-- Enable Realtime for bookmarks table
-- Go to: Database > Replication > Enable for 'bookmarks'
-- Or run:
-- ============================================
ALTER PUBLICATION supabase_realtime ADD TABLE bookmarks;
