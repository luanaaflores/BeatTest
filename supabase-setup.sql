-- Supabase Database Setup for Beat Maker
-- Run this SQL in your Supabase SQL Editor to create the beat_patterns table

CREATE TABLE IF NOT EXISTS beat_patterns (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  kick BOOLEAN[] NOT NULL,
  snare BOOLEAN[] NOT NULL,
  hihat BOOLEAN[] NOT NULL,
  cymbal BOOLEAN[] NOT NULL,
  tempo INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE beat_patterns ENABLE ROW LEVEL SECURITY;

-- Create a policy that allows anyone to read and write (for public access)
-- You can modify this to require authentication if needed
CREATE POLICY "Allow public read access" ON beat_patterns
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert access" ON beat_patterns
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update access" ON beat_patterns
  FOR UPDATE USING (true);

CREATE POLICY "Allow public delete access" ON beat_patterns
  FOR DELETE USING (true);

-- Create an index on created_at for faster sorting
CREATE INDEX IF NOT EXISTS idx_beat_patterns_created_at ON beat_patterns(created_at DESC);

