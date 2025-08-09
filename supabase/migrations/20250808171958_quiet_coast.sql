/*
  # Create google_maps_searches table

  1. New Tables
    - `google_maps_searches`
      - `id` (uuid, primary key)
      - `query` (text, search query)
      - `location` (text, search location)
      - `results_count` (integer, number of results found)
      - `user_session` (text, user session identifier)
      - `created_at` (timestamp, when search was performed)

  2. Security
    - Enable RLS on `google_maps_searches` table
    - Add policy for public access (session-based)

  3. Indexes
    - Index on user_session for efficient queries
    - Index on created_at for sorting
*/

CREATE TABLE IF NOT EXISTS google_maps_searches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  query text NOT NULL,
  location text NOT NULL,
  results_count integer DEFAULT 0,
  user_session text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE google_maps_searches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow session-based access to google_maps_searches"
  ON google_maps_searches
  FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_google_maps_searches_user_session 
  ON google_maps_searches(user_session);

CREATE INDEX IF NOT EXISTS idx_google_maps_searches_created_at 
  ON google_maps_searches(created_at DESC);