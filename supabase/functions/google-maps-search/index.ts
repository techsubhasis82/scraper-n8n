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
    const { query, location, options = {} } = await req.json()
    
    if (!query || !location) {
      throw new Error('Query and location are required')
    }

    // Get API keys from environment
    const googleMapsApiKey = Deno.env.get('GOOGLE_MAPS_API_KEY')
    const userSession = req.headers.get('x-user-session') || ''

    if (!googleMapsApiKey) {
      console.warn('Google Maps API key not configured, using mock data')
      
      // Generate mock data based on search criteria
      const generateMockResults = (count: number) => {
        const results = []
        
        for (let i = 0; i < count; i++) {
          const rating = options.min_rating ? 
            options.min_rating + Math.random() * (5 - options.min_rating) : 
            3 + Math.random() * 2
          
          const priceLevel = options.price_level || (Math.floor(Math.random() * 4) + 1)
          const isOpen = options.open_now ? true : Math.random() > 0.3
          
          // Skip if doesn't meet criteria
          if (options.min_rating && rating < options.min_rating) continue
          if (options.open_now && !isOpen) continue
          if (options.price_level && priceLevel !== options.price_level) continue
          
          results.push({
            id: crypto.randomUUID(),
            name: `${query} - ${['Premium', 'Express', 'Center', 'Plaza', 'Hub'][i % 5]} ${i + 1}`,
            category: ['Business', 'Service', 'Retail', 'Restaurant', 'Store'][Math.floor(Math.random() * 5)],
            address: `${100 + i * 111} ${['Main Street', 'Oak Avenue', 'Pine Street', 'Elm Drive', 'Park Boulevard'][i % 5]}, ${location}`,
            phone: `+1 (555) ${String(Math.floor(Math.random() * 900) + 100)}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
            website: `https://${query.replace(/\s+/g, '-').toLowerCase()}-${i + 1}.com`,
            rating: Math.round(rating * 10) / 10,
            reviews_count: Math.floor(Math.random() * 500) + 50,
            price_level: priceLevel,
            is_open: isOpen,
            hours: {
              today: isOpen ? '9:00 AM - 9:00 PM' : 'Closed - Opens at 9:00 AM',
              weekly: [
                'Monday: 9:00 AM - 9:00 PM',
                'Tuesday: 9:00 AM - 9:00 PM',
                'Wednesday: 9:00 AM - 9:00 PM',
                'Thursday: 9:00 AM - 9:00 PM',
                'Friday: 9:00 AM - 10:00 PM',
                'Saturday: 8:00 AM - 10:00 PM',
                'Sunday: 10:00 AM - 8:00 PM'
              ]
            },
            description: `${['Excellent', 'Outstanding', 'Top-rated', 'Premium', 'Professional'][Math.floor(Math.random() * 5)]} ${query} in ${location}. ${['Highly recommended by locals', 'Award-winning service', 'Customer favorite', 'Best in the area', 'Trusted by thousands'][Math.floor(Math.random() * 5)]}.`,
            coordinates: {
              lat: 40.7128 + (Math.random() - 0.5) * 0.2,
              lng: -74.0060 + (Math.random() - 0.5) * 0.2
            },
            recent_reviews: options.include_reviews ? [
              {
                author: ['Jennifer S.', 'Michael R.', 'Amanda K.', 'David L.', 'Rachel M.', 'Sarah T.'][Math.floor(Math.random() * 6)],
                rating: Math.floor(rating),
                text: [
                  'Outstanding service! Exceeded all expectations.',
                  'Best experience I\'ve had. Professional and efficient.',
                  'Great quality and reasonable prices.',
                  'Quick service and fair pricing.',
                  'Impressed with the quality. Highly recommended!',
                  'Good selection and helpful staff.'
                ][Math.floor(Math.random() * 6)],
                date: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString()
              }
            ] : [],
            photos: options.include_photos ? [
              {
                url: `https://picsum.photos/400/300?random=${i + Date.now()}`,
                width: 400,
                height: 300
              }
            ] : [],
            created_at: new Date().toISOString(),
            user_session: userSession
          })
        }
        
        return results.slice(0, count)
      }
      
      const mockResults = generateMockResults(options.max_results || 20)

      return new Response(
        JSON.stringify({ 
          success: true, 
          results: mockResults,
          total: mockResults.length,
          query,
          location,
          is_mock_data: true,
          note: 'Mock data - Google Maps API key not configured. Add GOOGLE_MAPS_API_KEY to environment variables for real data.'
        }),
        { 
          headers: { 
            ...corsHeaders, 
            'Content-Type': 'application/json' 
          } 
        }
      )
    }

    // Step 1: Search Google Places API
    console.log('Searching Google Places for:', query, 'in', location)
    
    let searchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query + ' ' + location)}&key=${googleMapsApiKey}`
    
    // Add search criteria to URL
    if (options.min_rating) {
      searchUrl += `&minprice=${Math.floor(options.min_rating)}`
    }
    if (options.price_level) {
      searchUrl += `&minprice=${options.price_level}&maxprice=${options.price_level}`
    }
    if (options.open_now) {
      searchUrl += `&opennow=true`
    }
    
    const placesResponse = await fetch(searchUrl)
    
    if (!placesResponse.ok) {
      throw new Error(`Google Places API error: ${placesResponse.status}`)
    }

    const placesData = await placesResponse.json()
    
    if (placesData.status !== 'OK' && placesData.status !== 'ZERO_RESULTS') {
      throw new Error(`Google Places API error: ${placesData.status}`)
    }

    const results = []
    const maxResults = Math.min(options.max_results || 20, placesData.results?.length || 0)

    // Step 2: Get detailed information for each place
    for (let i = 0; i < maxResults; i++) {
      const place = placesData.results[i]
      
      try {
        // Get place details
        let detailsFields = 'name,formatted_address,formatted_phone_number,website,rating,user_ratings_total,price_level,opening_hours,geometry'
        
        if (options.include_reviews) {
          detailsFields += ',reviews'
        }
        if (options.include_photos) {
          detailsFields += ',photos'
        }
        
        const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&fields=${detailsFields}&key=${googleMapsApiKey}`
        
        const detailsResponse = await fetch(detailsUrl)
        const detailsData = await detailsResponse.json()
        
        if (detailsData.status === 'OK' && detailsData.result) {
          const details = detailsData.result
          
          // Apply filters
          if (options.min_rating && details.rating < options.min_rating) continue
          if (options.price_level && details.price_level !== options.price_level) continue
          if (options.open_now && !details.opening_hours?.open_now) continue
          
          const result = {
            id: place.place_id,
            name: details.name || place.name,
            category: place.types?.[0]?.replace(/_/g, ' ') || 'Business',
            address: details.formatted_address,
            phone: details.formatted_phone_number,
            website: details.website,
            rating: details.rating,
            reviews_count: details.user_ratings_total,
            price_level: details.price_level,
            is_open: details.opening_hours?.open_now,
            hours: details.opening_hours ? {
              today: details.opening_hours.weekday_text?.[new Date().getDay()],
              weekly: details.opening_hours.weekday_text
            } : undefined,
            description: place.formatted_address,
            coordinates: details.geometry?.location ? {
              lat: details.geometry.location.lat,
              lng: details.geometry.location.lng
            } : undefined,
            recent_reviews: options.include_reviews && details.reviews ?
              details.reviews.slice(0, 3).map((review: any) => ({
                author: review.author_name,
                rating: review.rating,
                text: review.text,
                date: new Date(review.time * 1000).toISOString()
              })) : [],
            photos: options.include_photos && details.photos ? details.photos.slice(0, 3).map((photo: any) => ({
              url: `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${photo.photo_reference}&key=${googleMapsApiKey}`,
              width: photo.width,
              height: photo.height
            })) : [],
            created_at: new Date().toISOString(),
            user_session: userSession
          }
          
          results.push(result)
        }
      } catch (detailError) {
        console.error(`Error getting details for place ${place.place_id}:`, detailError)
        // Continue with next place
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        results,
        total: results.length,
        query,
        location,
        is_mock_data: false,
        note: 'Real Google Maps data'
      }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    )

  } catch (error) {
    console.error('Google Maps search error:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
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