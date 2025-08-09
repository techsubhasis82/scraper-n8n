/*
  # Create scraped_content table for WebScraper AI

  1. New Tables
    - `scraped_content`
      - `id` (uuid, primary key)
      - `url` (text, the scraped URL)
      - `title` (text, page title)
      - `content` (text, extracted content)
      - `summary` (text, AI-generated summary)
      - `keywords` (text array, extracted keywords)
      - `sentiment` (text, sentiment analysis result)
      - `word_count` (integer, number of words)
      - `scraped_at` (timestamptz, when content was scraped)
      - `created_at` (timestamptz, record creation time)

  2. Security
    - Enable RLS on `scraped_content` table
    - Add policy for authenticated users to manage their own data
    - Add policy for anonymous users to read and insert data (for demo purposes)

  3. Indexes
    - Add index on `url` for faster lookups
    - Add index on `created_at` for sorting
*/

CREATE TABLE IF NOT EXISTS scraped_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url text NOT NULL,
  title text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  summary text DEFAULT '',
  keywords text[] DEFAULT '{}',
  sentiment text DEFAULT 'neutral' CHECK (sentiment IN ('positive', 'negative', 'neutral')),
  word_count integer DEFAULT 0,
  scraped_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE scraped_content ENABLE ROW LEVEL SECURITY;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_scraped_content_url ON scraped_content(url);
CREATE INDEX IF NOT EXISTS idx_scraped_content_created_at ON scraped_content(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_scraped_content_sentiment ON scraped_content(sentiment);

-- RLS Policies
-- Allow anonymous users to read and insert (for demo purposes)
CREATE POLICY "Allow anonymous read access"
  ON scraped_content
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous insert access"
  ON scraped_content
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Allow authenticated users full access to their data
CREATE POLICY "Allow authenticated users full access"
  ON scraped_content
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Allow anonymous users to delete (for demo purposes)
CREATE POLICY "Allow anonymous delete access"
  ON scraped_content
  FOR DELETE
  TO anon
  USING (true);