import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-user-session',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { url, options = {} } = await req.json()
    
    if (!url) {
      throw new Error('URL is required')
    }

    // Get API keys from environment
    const firecrawlApiKey = Deno.env.get('FIRECRAWL_API_KEY')
    const geminiApiKey = Deno.env.get('GEMINI_API_KEY')

    if (!firecrawlApiKey) {
      console.warn('Firecrawl API key not configured, using alternative methods')
    }

    let scrapedContent = null
    let content = ''
    let title = ''
    let description = ''

    // Try multiple scraping approaches
    const scrapingApproaches = [
      // Approach 1: Firecrawl (if API key available)
      async () => {
        if (!firecrawlApiKey) throw new Error('Firecrawl API key not available')
        
        console.log('Trying Firecrawl API...')
        const response = await fetch('https://api.firecrawl.dev/v0/scrape', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${firecrawlApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url,
            pageOptions: {
              includeHtml: false,
              includeRawHtml: false,
              onlyMainContent: true,
            }
          }),
        })
        
        if (!response.ok) throw new Error(`Firecrawl error: ${response.status}`)
        const data = await response.json()
        if (!data.success) throw new Error('Firecrawl scraping failed')
        return data.data
      },
      
      // Approach 2: Puppeteer-like scraping service
      async () => {
        console.log('Trying ScrapingBee alternative...')
        const response = await fetch(`https://api.scrapfly.io/scrape?url=${encodeURIComponent(url)}&format=json&render_js=false`, {
          headers: {
            'Authorization': 'Bearer demo-key' // This would need a real API key
          }
        })
        if (!response.ok) throw new Error('ScrapingBee alternative failed')
        const data = await response.json()
        return { content: data.content, title: data.title }
      },
      
      // Approach 3: Simple HTTP request with user agent rotation
      async () => {
        console.log('Trying direct HTTP request...')
        const userAgents = [
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        ]
        
        const response = await fetch(url, {
          headers: {
            'User-Agent': userAgents[Math.floor(Math.random() * userAgents.length)],
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
          }
        })
        
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const html = await response.text()
        
        // Basic HTML parsing
        const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
        const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i)
        
        return {
          content: html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
          title: titleMatch ? titleMatch[1] : '',
          description: descMatch ? descMatch[1] : ''
        }
      }
    ]

    // Try each approach until one succeeds
    let lastError = null
    for (let i = 0; i < scrapingApproaches.length; i++) {
      try {
        scrapedContent = await scrapingApproaches[i]()
        console.log(`Scraping approach ${i + 1} succeeded`)
        break
      } catch (error) {
        console.warn(`Scraping approach ${i + 1} failed:`, error.message)
        lastError = error
        // Wait before trying next approach
        if (i < scrapingApproaches.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 2000))
        }
      }
    }

    if (!scrapedContent) {
      throw new Error(`All scraping approaches failed. Last error: ${lastError?.message || 'Unknown error'}`)
    }

    content = scrapedContent.content || scrapedContent.markdown || ''
    title = scrapedContent.title || `Content from ${new URL(url).hostname}`
    description = scrapedContent.description || scrapedContent.meta?.description || ''

    // Extract headings from content
    const headings = []
    const headingMatches = content.match(/^#{1,6}\s+(.+)$/gm) || []
    headingMatches.forEach(match => {
      const level = match.match(/^#+/)[0].length
      const text = match.replace(/^#+\s+/, '')
      headings.push({ level, text })
    })

    // Extract links
    const links = []
    const linkMatches = content.match(/\[([^\]]+)\]\(([^)]+)\)/g) || []
    linkMatches.forEach(match => {
      const linkMatch = match.match(/\[([^\]]+)\]\(([^)]+)\)/)
      if (linkMatch) {
        links.push({ text: linkMatch[1], url: linkMatch[2] })
      }
    })

    // Step 2: Analyze with Gemini (if API key available)
    let aiSummary = ''
    let keywords = []
    let sentimentScore = 0.5
    let seoScore = 50

    if (geminiApiKey && options.include_ai_analysis) {
      console.log('Analyzing content with Gemini')
      
      const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${geminiApiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Analyze this webpage content and provide:
1. A concise summary (2-3 sentences)
2. 5-10 relevant keywords (comma-separated)
3. Sentiment score (0.0 to 1.0, where 0.0 is very negative, 0.5 is neutral, 1.0 is very positive)
4. SEO score (0-100 based on content quality, structure, and optimization)

Format your response as JSON:
{
  "summary": "...",
  "keywords": ["keyword1", "keyword2", ...],
  "sentiment_score": 0.0-1.0,
  "seo_score": 0-100
}

Content to analyze:
Title: ${title}
Description: ${description}
Content: ${content.substring(0, 4000)}`
            }]
          }],
          generationConfig: {
            temperature: 0.3,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          }
        }),
      })

      if (geminiResponse.ok) {
        const geminiData = await geminiResponse.json()
        const generatedText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || ''
        
        try {
          // Extract JSON from the response
          const jsonMatch = generatedText.match(/\{[\s\S]*\}/)
          if (jsonMatch) {
            const analysis = JSON.parse(jsonMatch[0])
            aiSummary = analysis.summary || ''
            keywords = Array.isArray(analysis.keywords) ? analysis.keywords : []
            sentimentScore = typeof analysis.sentiment_score === 'number' ? analysis.sentiment_score : 0.5
            seoScore = typeof analysis.seo_score === 'number' ? analysis.seo_score : 50
          }
        } catch (parseError) {
          console.error('Error parsing Gemini response:', parseError)
          // Fallback to basic analysis
          aiSummary = `Analysis of ${title}: ${content.substring(0, 200)}...`
          keywords = title.toLowerCase().split(/\s+/).filter(word => word.length > 3).slice(0, 5)
        }
      }
    } else {
      // Basic analysis without AI
      const wordCount = content.split(/\s+/).length
      const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 20)
      const firstSentence = sentences[0]?.trim() || ''
      
      // Extract keywords
      const text = (title + ' ' + content).toLowerCase()
      const words = text.match(/\b[a-z]{4,}\b/g) || []
      const wordCount2 = {}
      
      words.forEach(word => {
        if (!['this', 'that', 'with', 'have', 'will', 'been', 'from', 'they', 'know', 'want', 'been', 'good', 'much', 'some', 'time', 'very', 'when', 'come', 'here', 'just', 'like', 'long', 'make', 'many', 'over', 'such', 'take', 'than', 'them', 'well', 'were'].includes(word)) {
          wordCount2[word] = (wordCount2[word] || 0) + 1
        }
      })
      
      keywords = Object.entries(wordCount2)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 8)
        .map(([word]) => word)
      
      aiSummary = `Analysis of "${title}": This page contains ${wordCount} words and covers topics related to ${keywords.slice(0, 3).join(', ')}. ${firstSentence ? firstSentence.substring(0, 150) + '...' : 'Content focuses on the main topic with relevant information and details.'}`
      
      // Basic sentiment analysis
      const positiveWords = ['good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'awesome', 'perfect', 'best', 'love', 'like', 'enjoy', 'happy', 'pleased', 'satisfied']
      const negativeWords = ['bad', 'terrible', 'awful', 'horrible', 'worst', 'hate', 'dislike', 'angry', 'frustrated', 'disappointed', 'poor', 'slow', 'difficult']
      
      const contentWords = content.toLowerCase().split(/\s+/)
      let positiveCount = 0
      let negativeCount = 0
      
      contentWords.forEach(word => {
        if (positiveWords.includes(word)) positiveCount++
        if (negativeWords.includes(word)) negativeCount++
      })
      
      const total = positiveCount + negativeCount
      sentimentScore = total === 0 ? 0.5 : Math.max(0, Math.min(1, 0.5 + (positiveCount - negativeCount) / (total * 2)))
      
      // Basic SEO score
      let score = 0
      if (title && title.length > 0) score += 15
      if (title && title.length >= 30 && title.length <= 60) score += 10
      if (description && description.length > 0) score += 15
      if (description && description.length >= 120 && description.length <= 160) score += 10
      if (headings.length > 0) score += 15
      if (headings.some(h => h.level === 1)) score += 10
      if (wordCount > 300) score += 10
      if (wordCount > 1000) score += 15
      
      seoScore = Math.min(100, score)
    }

    // Calculate reading time
    const wordCount = content.split(/\s+/).length
    const readingTime = Math.ceil(wordCount / 200) // 200 words per minute

    // Prepare response data
    const result = {
      url,
      title,
      meta_description: description,
      raw_content: content,
      headings,
      links,
      images: scrapedContent.images || [],
      ai_summary: aiSummary,
      keywords,
      sentiment_score: sentimentScore,
      seo_score: seoScore,
      reading_time: readingTime,
      status: 'completed',
      created_at: new Date().toISOString(),
      analyzed_at: new Date().toISOString(),
      user_session: req.headers.get('x-user-session') || '',
      share_token: crypto.randomUUID(),
    }

    return new Response(
      JSON.stringify({ success: true, data: result }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    )

  } catch (error) {
    console.error('Scraping error:', error)
    
    // Return detailed error information
    const errorResult = {
      url: req.url,
      title: `Failed to scrape ${req.url}`,
      meta_description: 'Scraping failed due to access restrictions',
      raw_content: `Unable to access content from this URL. Error: ${error.message}\n\nPossible reasons:\n1. Website blocks automated requests\n2. Authentication required\n3. Geographic restrictions\n4. Rate limiting\n5. CORS policy restrictions`,
      headings: [],
      links: [],
      images: [],
      ai_summary: `Scraping failed for this URL. The website may be using anti-bot protection or requires special access permissions.`,
      keywords: ['access-denied', 'scraping-blocked'],
      sentiment_score: null,
      seo_score: null,
      reading_time: null,
      status: 'failed',
      error_message: error.message,
      created_at: new Date().toISOString(),
      analyzed_at: null,
      user_session: req.headers.get('x-user-session') || '',
      share_token: crypto.randomUUID(),
    }
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message,
        data: errorResult
      }),
      { 
        status: 500,
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    )
  }
})