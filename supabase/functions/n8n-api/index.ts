import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-api-key',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const url = new URL(req.url)
    const path = url.pathname

    // API Key validation
    const apiKey = req.headers.get('x-api-key')
    if (!apiKey || !apiKey.startsWith('wsa_')) {
      return new Response(
        JSON.stringify({ error: 'Invalid or missing API key' }),
        { 
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Route handling
    if (path === '/api/scrape' && req.method === 'POST') {
      return await handleSingleScrape(req)
    } else if (path === '/api/bulk-scrape' && req.method === 'POST') {
      return await handleBulkScrape(req)
    } else if (path.startsWith('/api/results/') && req.method === 'GET') {
      return await handleGetResults(req, path)
    } else if (path === '/api/status' && req.method === 'GET') {
      return await handleStatus(req)
    }

    return new Response(
      JSON.stringify({ error: 'Endpoint not found' }),
      { 
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )

  } catch (error) {
    console.error('API Error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})

async function handleSingleScrape(req: Request) {
  const { url, webhook_url, options = {} } = await req.json()
  
  if (!url) {
    return new Response(
      JSON.stringify({ error: 'URL is required' }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }

  const jobId = crypto.randomUUID()
  
  // Start scraping asynchronously
  scrapeUrlAsync(url, webhook_url, jobId, options)
  
  return new Response(
    JSON.stringify({ 
      success: true, 
      job_id: jobId,
      message: 'Scraping started',
      webhook_url: webhook_url || null
    }),
    { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    }
  )
}

async function handleBulkScrape(req: Request) {
  const { urls, webhook_url, options = {} } = await req.json()
  
  if (!urls || !Array.isArray(urls) || urls.length === 0) {
    return new Response(
      JSON.stringify({ error: 'URLs array is required' }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }

  const jobId = crypto.randomUUID()
  
  // Start bulk scraping asynchronously
  bulkScrapeAsync(urls, webhook_url, jobId, options)
  
  return new Response(
    JSON.stringify({ 
      success: true, 
      job_id: jobId,
      message: 'Bulk scraping started',
      total_urls: urls.length,
      webhook_url: webhook_url || null
    }),
    { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    }
  )
}

async function handleGetResults(req: Request, path: string) {
  const jobId = path.split('/').pop()
  
  if (!jobId) {
    return new Response(
      JSON.stringify({ error: 'Job ID is required' }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }

  // In a real implementation, you would fetch from database
  // For now, return a mock response
  return new Response(
    JSON.stringify({ 
      job_id: jobId,
      status: 'completed',
      results: {
        url: 'https://example.com',
        title: 'Example Page',
        content: 'Page content...',
        scraped_at: new Date().toISOString()
      }
    }),
    { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    }
  )
}

async function handleStatus(req: Request) {
  return new Response(
    JSON.stringify({ 
      status: 'healthy',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      endpoints: [
        'POST /api/scrape',
        'POST /api/bulk-scrape',
        'GET /api/results/{id}',
        'GET /api/status'
      ]
    }),
    { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    }
  )
}

async function scrapeUrlAsync(url: string, webhookUrl: string | null, jobId: string, options: any) {
  try {
    // Call the existing scrape-single function
    const response = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/scrape-single`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url, options }),
    })

    const result = await response.json()
    
    // Send webhook notification if provided
    if (webhookUrl) {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'WebScraper-AI/1.0'
        },
        body: JSON.stringify({
          event: result.success ? 'scrape.completed' : 'scrape.failed',
          job_id: jobId,
          timestamp: new Date().toISOString(),
          data: result
        })
      })
    }
  } catch (error) {
    console.error('Async scraping error:', error)
    
    // Send error webhook if provided
    if (webhookUrl) {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'WebScraper-AI/1.0'
        },
        body: JSON.stringify({
          event: 'scrape.failed',
          job_id: jobId,
          timestamp: new Date().toISOString(),
          error: error.message
        })
      })
    }
  }
}

async function bulkScrapeAsync(urls: string[], webhookUrl: string | null, jobId: string, options: any) {
  try {
    // Call the existing scrape-bulk function
    const response = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/scrape-bulk`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ urls, options }),
    })

    const result = await response.json()
    
    // Send webhook notification if provided
    if (webhookUrl) {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'WebScraper-AI/1.0'
        },
        body: JSON.stringify({
          event: 'bulk.completed',
          job_id: jobId,
          timestamp: new Date().toISOString(),
          data: result
        })
      })
    }
  } catch (error) {
    console.error('Async bulk scraping error:', error)
    
    // Send error webhook if provided
    if (webhookUrl) {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'WebScraper-AI/1.0'
        },
        body: JSON.stringify({
          event: 'bulk.failed',
          job_id: jobId,
          timestamp: new Date().toISOString(),
          error: error.message
        })
      })
    }
  }
}