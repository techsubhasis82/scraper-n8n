export interface ScrapedPage {
  id: string
  url: string
  title: string | null
  content_type: string | null
  meta_description: string | null
  raw_content: string | null
  headings: Array<{level: number, text: string}>
  links: Array<{url: string, text: string}>
  images: Array<{src: string, alt: string}>
  ai_summary: string | null
  keywords: string[]
  sentiment_score: number | null
  seo_score: number | null
  reading_time: number | null
  processing_time: number | null
  status: 'processing' | 'completed' | 'failed'
  error_message: string | null
  created_at: string
  analyzed_at: string | null
  user_session: string
  share_token: string
}

export interface CompetitorAnalysis {
  id: string
  name: string
  urls: string[]
  results: any
  insights: {
    market_position: string
    strengths: string[]
    opportunities: string[]
    recommendations: string[]
  }
  created_at: string
  user_session: string
}

export interface WebsiteMonitor {
  id: string
  url: string
  name: string
  check_interval: number
  last_check: string | null
  changes_detected: number
  webhook_url: string | null
  active: boolean
  created_at: string
  user_session: string
}

export interface Statistics {
  totalScraped: number
  successRate: number
  avgProcessingTime: number
  totalCompetitorAnalyses: number
  activeMonitors: number
}

export interface NavigationItem {
  id: string
  name: string
  icon: string
  description: string
}

export interface BulkScrapeJob {
  id: string
  urls: string[]
  status: 'pending' | 'processing' | 'completed' | 'failed'
  progress: number
  results: ScrapedPage[]
  created_at: string
}

export interface GoogleMapsResult {
  id: string
  name: string
  category: string
  address?: string
  phone?: string
  website?: string
  rating?: number
  reviews_count?: number
  price_level?: number // 1-4 ($, $$, $$$, $$$$)
  is_open?: boolean
  hours?: {
    today?: string
    weekly?: string[]
  }
  description?: string
  coordinates?: {
    lat: number
    lng: number
  }
  recent_reviews?: Array<{
    author: string
    rating: number
    text: string
    date: string
  }>
  photos?: Array<{
    url: string
    width: number
    height: number
  }>
  created_at: string
  user_session: string
}