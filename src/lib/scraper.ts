// This file is deprecated - scraping is now handled by Supabase Edge Functions
// using Firecrawl API for web scraping and Gemini API for AI analysis

export const WebScraper = {
  scrapeUrl: () => {
    throw new Error('WebScraper.scrapeUrl is deprecated. Use the Edge Functions instead.')
  }
}