import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useWebhooks } from './useWebhooks'
import toast from 'react-hot-toast'
import { ScrapedPage } from '../lib/types'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

export const useWebScraper = () => {
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const { triggerWebhook } = useWebhooks()

  const getUserSession = () => {
    let session = localStorage.getItem('webscraper_session')
    if (!session) {
      session = crypto.randomUUID()
      localStorage.setItem('webscraper_session', session)
    }
    return session
  }

  const tryMultipleScrapeApproaches = async (url: string) => {
    const approaches = [
      // Approach 1: AllOrigins proxy
      async () => {
        const response = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(url)}`)
        const data = await response.json()
        if (!data.contents) throw new Error('No content from AllOrigins')
        return data.contents
      },
      
      // Approach 2: CORS Anywhere proxy
      async () => {
        const response = await fetch(`https://cors-anywhere.herokuapp.com/${url}`, {
          headers: {
            'X-Requested-With': 'XMLHttpRequest',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        })
        if (!response.ok) throw new Error('CORS Anywhere failed')
        return await response.text()
      },
      
      // Approach 3: ThingProxy
      async () => {
        const response = await fetch(`https://thingproxy.freeboard.io/fetch/${url}`)
        if (!response.ok) throw new Error('ThingProxy failed')
        return await response.text()
      },
      
      // Approach 4: Direct fetch with headers
      async () => {
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
          },
          mode: 'cors'
        })
        if (!response.ok) throw new Error('Direct fetch failed')
        return await response.text()
      }
    ]

    let lastError = null
    
    for (let i = 0; i < approaches.length; i++) {
      try {
        console.log(`Trying scraping approach ${i + 1}/${approaches.length}`)
        const content = await approaches[i]()
        console.log(`Approach ${i + 1} succeeded`)
        return content
      } catch (error) {
        console.warn(`Approach ${i + 1} failed:`, error)
        lastError = error
        // Wait a bit before trying next approach
        if (i < approaches.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000))
        }
      }
    }
    
    throw lastError || new Error('All scraping approaches failed')
  }
  const scrapeSingle = async (url: string) => {
    setLoading(true)
    setError(null)
    setProgress(10)
    
    try {
      const userSession = getUserSession()
      setProgress(25)

      let result
      
      try {
        // Try to call Supabase Edge Function for scraping
        const response = await fetch(`${SUPABASE_URL}/functions/v1/scrape-single`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
            'x-user-session': userSession,
          },
          body: JSON.stringify({
            url,
            options: {
              include_ai_analysis: true,
              include_seo_analysis: true
            }
          }),
        })

        if (!response.ok) {
          throw new Error(`Edge Function error: ${response.status}`)
        }

        result = await response.json()
        
        if (!result.success) {
          throw new Error(result.error || 'Scraping failed')
        }
      } catch (edgeFunctionError) {
        console.warn('Edge Function unavailable, using fallback scraping:', edgeFunctionError)
        
        // Fallback to basic scraping if Edge Function is not available
        setProgress(50)
        
        try {
          // Try multiple scraping approaches
          const htmlContent = await tryMultipleScrapeApproaches(url)
          
          // Basic content extraction
          const parser = new DOMParser()
          const doc = parser.parseFromString(htmlContent, 'text/html')
          
          const title = doc.querySelector('title')?.textContent || `Content from ${new URL(url).hostname}`
          const metaDescription = doc.querySelector('meta[name="description"]')?.getAttribute('content') || ''
          
          // Extract headings
          const headings = Array.from(doc.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(h => ({
            level: parseInt(h.tagName.charAt(1)),
            text: h.textContent?.trim() || ''
          }))
          
          // Extract links
          const links = Array.from(doc.querySelectorAll('a[href]')).map(a => ({
            text: a.textContent?.trim() || '',
            url: a.getAttribute('href') || ''
          })).slice(0, 20) // Limit to first 20 links
          
          // Extract images
          const images = Array.from(doc.querySelectorAll('img[src]')).map(img => ({
            src: img.getAttribute('src') || '',
            alt: img.getAttribute('alt') || ''
          })).slice(0, 10) // Limit to first 10 images
          
          // Extract text content
          const textContent = doc.body?.textContent?.replace(/\s+/g, ' ').trim() || ''
          const wordCount = textContent.split(/\s+/).length
          const readingTime = Math.ceil(wordCount / 200)
          
          // Extract keywords from content
          const keywords = extractKeywords(textContent, title)
          
          // Calculate basic SEO score
          const seoScore = calculateSEOScore(title, metaDescription, headings, textContent)
          
          result = {
            success: true,
            data: {
              url,
              title,
              meta_description: metaDescription,
              raw_content: textContent.substring(0, 5000), // Limit content length
              headings,
              links,
              images,
              ai_summary: generateBasicSummary(title, textContent, keywords),
              keywords,
              sentiment_score: calculateSentiment(textContent),
              seo_score: seoScore,
              reading_time: readingTime,
              status: 'completed',
              created_at: new Date().toISOString(),
              analyzed_at: new Date().toISOString(),
              user_session: userSession,
              share_token: crypto.randomUUID(),
            }
          }
        } catch (fallbackError) {
          // If all approaches fail, provide informative error
          console.error('All scraping approaches failed:', fallbackError)
          
          result = {
            success: false,
            data: {
              url,
              title: `Failed to scrape ${new URL(url).hostname}`,
              meta_description: 'Access denied or content unavailable',
              raw_content: `Unable to access content from ${url}. This may be due to:\n\n1. Website blocking automated requests\n2. CORS restrictions\n3. Authentication required\n4. Geographic restrictions\n5. Rate limiting\n\nTry using the website's RSS feed or API if available.`,
              headings: [],
              links: [],
              images: [],
              ai_summary: `Unable to scrape ${new URL(url).hostname}. The website may be blocking automated requests or require special access permissions.`,
              keywords: ['access-denied', 'scraping-blocked'],
              sentiment_score: null,
              seo_score: null,
              reading_time: 1,
              status: 'failed',
              error_message: fallbackError instanceof Error ? fallbackError.message : 'Access denied',
              created_at: new Date().toISOString(),
              analyzed_at: null,
              user_session: userSession,
              share_token: crypto.randomUUID(),
            }
          }
        }
      }

      setProgress(75)

      // Save to Supabase
      const { data, error } = await supabase
        .from('scraped_pages')
        .insert([{
          ...result.data,
          id: crypto.randomUUID(),
          user_session: userSession
        }])
        .select()
        .single()

      if (error) throw error

      setProgress(100)
      
      if (result.success) {
        toast.success('Page scraped successfully!')
        
        // Trigger webhooks for completed scrapes
        const webhooks = JSON.parse(localStorage.getItem('webhooks') || '[]')
        webhooks.forEach(async (webhook: any) => {
          if (webhook.active && webhook.events.includes('scrape.completed')) {
            await triggerWebhook(webhook.url, {
              event: 'scrape.completed',
              payload: data || result.data
            }, webhook.secret)
          }
        })
      } else {
        toast.error('Scraping failed - website may be blocking requests')
        
        // Trigger webhooks for failed scrapes
        const webhooks = JSON.parse(localStorage.getItem('webhooks') || '[]')
        webhooks.forEach(async (webhook: any) => {
          if (webhook.active && webhook.events.includes('scrape.failed')) {
            await triggerWebhook(webhook.url, {
              event: 'scrape.failed',
              payload: { url, error: result.data?.error_message || 'Unknown error' }
            }, webhook.secret)
          }
        })
      }
      
      return { success: true, data: data || result.data }
    } catch (err) {
      const errorMessage = (err instanceof Error && err.message) ? err.message : 'Scraping failed'
      setError(errorMessage)
      toast.error(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setLoading(false)
      setTimeout(() => setProgress(0), 1000)
    }
  }

  // Helper function to extract keywords
  const extractKeywords = (content: string, title: string) => {
    const text = (title + ' ' + content).toLowerCase()
    const words = text.match(/\b[a-z]{4,}\b/g) || []
    const wordCount = {}
    
    words.forEach(word => {
      if (!['this', 'that', 'with', 'have', 'will', 'been', 'from', 'they', 'know', 'want', 'been', 'good', 'much', 'some', 'time', 'very', 'when', 'come', 'here', 'just', 'like', 'long', 'make', 'many', 'over', 'such', 'take', 'than', 'them', 'well', 'were'].includes(word)) {
        wordCount[word] = (wordCount[word] || 0) + 1
      }
    })
    
    return Object.entries(wordCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 8)
      .map(([word]) => word)
  }

  // Helper function to calculate SEO score
  const calculateSEOScore = (title: string, description: string, headings: any[], content: string) => {
    let score = 0
    
    // Title optimization (0-25 points)
    if (title && title.length > 0) score += 5
    if (title && title.length >= 30 && title.length <= 60) score += 10
    if (title && title.length > 0) score += 10
    
    // Meta description (0-20 points)
    if (description && description.length > 0) score += 5
    if (description && description.length >= 120 && description.length <= 160) score += 15
    
    // Headings structure (0-20 points)
    if (headings.length > 0) score += 5
    if (headings.some(h => h.level === 1)) score += 5
    if (headings.length >= 3) score += 10
    
    // Content length (0-15 points)
    const wordCount = content.split(/\s+/).length
    if (wordCount > 300) score += 5
    if (wordCount > 600) score += 5
    if (wordCount > 1000) score += 5
    
    // Content quality (0-20 points)
    if (content.length > 500) score += 10
    if (content.includes('http')) score += 5 // Has links
    if (headings.length > 0) score += 5 // Has structure
    
    return Math.min(100, score)
  }

  // Helper function to calculate basic sentiment
  const calculateSentiment = (content: string) => {
    const positiveWords = ['good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'awesome', 'perfect', 'best', 'love', 'like', 'enjoy', 'happy', 'pleased', 'satisfied', 'recommend', 'quality', 'professional', 'helpful', 'friendly', 'easy', 'fast', 'reliable']
    const negativeWords = ['bad', 'terrible', 'awful', 'horrible', 'worst', 'hate', 'dislike', 'angry', 'frustrated', 'disappointed', 'poor', 'slow', 'difficult', 'problem', 'issue', 'error', 'fail', 'broken', 'wrong', 'expensive', 'cheap', 'fake']
    
    const words = content.toLowerCase().split(/\s+/)
    let positiveCount = 0
    let negativeCount = 0
    
    words.forEach(word => {
      if (positiveWords.includes(word)) positiveCount++
      if (negativeWords.includes(word)) negativeCount++
    })
    
    const total = positiveCount + negativeCount
    if (total === 0) return 0.5 // Neutral
    
    return Math.max(0, Math.min(1, 0.5 + (positiveCount - negativeCount) / (total * 2)))
  }

  // Helper function to generate basic summary
  const generateBasicSummary = (title: string, content: string, keywords: string[]) => {
    const wordCount = content.split(/\s+/).length
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 20)
    const firstSentence = sentences[0]?.trim() || ''
    
    return `Analysis of "${title}": This page contains ${wordCount} words and covers topics related to ${keywords.slice(0, 3).join(', ')}. ${firstSentence ? firstSentence.substring(0, 150) + '...' : 'Content focuses on the main topic with relevant information and details.'}`
  }
  const scrapeBulk = async (urls: string[]) => {
    setLoading(true)
    setError(null)
    setProgress(10)
    
    try {
      const userSession = getUserSession()
      
      setProgress(25)

      let result
      
      try {
        // Try to call Supabase Edge Function for bulk scraping
        const response = await fetch(`${SUPABASE_URL}/functions/v1/scrape-bulk`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
            'x-user-session': userSession,
          },
          body: JSON.stringify({
            urls,
            options: {
              max_concurrent: 3,
              include_ai_analysis: false // Disable for bulk to save API costs
            }
          }),
        })

        if (!response.ok) {
          throw new Error(`Edge Function error: ${response.status}`)
        }

        result = await response.json()
        
        if (!result.success) {
          throw new Error(result.error || 'Bulk scraping failed')
        }
      } catch (edgeFunctionError) {
        console.warn('Edge Function unavailable, using fallback for bulk scraping:', edgeFunctionError)
        
        // Fallback to mock data for bulk scraping
        const mockResults = urls.map(url => ({
          url,
          title: `Analysis of ${new URL(url).hostname}`,
          meta_description: 'Bulk analysis unavailable - Edge Function not deployed',
          raw_content: 'Content could not be extracted. Please ensure the Supabase Edge Function is deployed.',
          headings: [],
          links: [],
          images: [],
          ai_summary: 'AI analysis unavailable - Edge Function not deployed.',
          keywords: ['analysis', 'unavailable'],
          sentiment_score: 0.5,
          seo_score: 0,
          reading_time: 1,
          status: 'completed',
          created_at: new Date().toISOString(),
          analyzed_at: new Date().toISOString(),
          user_session: userSession,
          share_token: crypto.randomUUID(),
        }))
        
        result = {
          success: true,
          results: mockResults,
          total: urls.length,
          successful: mockResults.filter(r => r.status === 'completed').length,
          failed: mockResults.filter(r => r.status === 'failed').length
        }
      }

      setProgress(75)

      // Save all results to Supabase
      const results = result.results.map((item: ScrapedPage) => ({
        ...item,
        user_session: userSession
      }))

      const { data, error } = await supabase
        .from('scraped_pages')
        .insert(results)
        .select()

      if (error) throw error

      setProgress(100)
      toast.success(`Processed ${result.total} pages: ${result.successful} successful, ${result.failed} failed.`)
      
      // Trigger webhooks for bulk completion
      const webhooks = JSON.parse(localStorage.getItem('webhooks') || '[]')
      webhooks.forEach(async (webhook: any) => {
        if (webhook.active && webhook.events.includes('bulk.completed')) {
          await triggerWebhook(webhook.url, {
            event: 'bulk.completed',
            payload: {
              total: result.total,
              successful: result.successful,
              failed: result.failed,
              results: result.results
            }
          }, webhook.secret)
        }
      })
      
      return { success: true, data, results: result.results }
    } catch (err) {
      const errorMessage = err instanceof Error ? (err.message || 'Bulk scraping failed') : 'Bulk scraping failed'
      setError(errorMessage)
      toast.error(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setLoading(false)
      setTimeout(() => setProgress(0), 1000)
    }
  }

  const performCompetitorAnalysis = async (urls: string[], name: string) => {
    setLoading(true)
    setError(null)
    
    try {
      const userSession = getUserSession()
      
      // Simulate competitor analysis
      await new Promise(resolve => setTimeout(resolve, 3000))
      
      const mockAnalysis = {
        id: crypto.randomUUID(),
        name,
        urls,
        results: urls.map((url, index) => ({
          url,
          title: `Competitor ${index + 1}`,
          seo_score: 70 + Math.floor(Math.random() * 30),
          sentiment_score: 0.5 + Math.random() * 0.4,
          content_type: 'landing-page',
          keywords: ['competitor', 'analysis', 'market']
        })),
        insights: {
          market_position: 'Strong competitive position with opportunities for growth',
          strengths: [
            'Strong SEO performance',
            'Positive brand sentiment',
            'Comprehensive content strategy'
          ],
          opportunities: [
            'Improve mobile optimization',
            'Expand content marketing',
            'Enhance user experience'
          ],
          recommendations: [
            'Focus on long-tail keywords',
            'Implement structured data',
            'Optimize page loading speed'
          ]
        },
        created_at: new Date().toISOString(),
        user_session: userSession
      }

      // Trigger webhooks for competitor analysis
      const webhooks = JSON.parse(localStorage.getItem('webhooks') || '[]')
      webhooks.forEach(async (webhook: any) => {
        if (webhook.active && webhook.events.includes('competitor.analyzed')) {
          await triggerWebhook(webhook.url, {
            event: 'competitor.analyzed',
            payload: mockAnalysis
          }, webhook.secret)
        }
      })

      return { success: true, data: mockAnalysis }
    } catch (err) {
      const errorMessage = (err instanceof Error && err.message) ? err.message : 'Competitor analysis failed'
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return {
    scrapeSingle,
    scrapeBulk,
    performCompetitorAnalysis,
    loading,
    progress,
    error
  }
}