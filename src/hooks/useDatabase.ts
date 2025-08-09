import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { ScrapedPage, CompetitorAnalysis, Statistics } from '../lib/types'

// Check if Supabase is properly configured
const isSupabaseConfigured = () => {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  return url && key && url !== 'your-supabase-url' && key !== 'your-supabase-anon-key'
}

export const useDatabase = () => {
  const [scrapedPages, setScrapedPages] = useState<ScrapedPage[]>([])
  const [competitorAnalyses, setCompetitorAnalyses] = useState<CompetitorAnalysis[]>([])
  const [loading, setLoading] = useState(false)
  const [connectionError, setConnectionError] = useState<string | null>(null)
  const [statistics, setStatistics] = useState<Statistics>({
    totalScraped: 0,
    successRate: 0,
    avgProcessingTime: 0,
    totalCompetitorAnalyses: 0,
    activeMonitors: 0
  })

  const getUserSession = () => localStorage.getItem('webscraper_session') || ''

  const fetchScrapedPages = async (limit = 50) => {
    setLoading(true)
    setConnectionError(null)
    try {
      // Check if Supabase is configured
      if (!isSupabaseConfigured()) {
        console.warn('Supabase not configured, using empty data')
        setScrapedPages([])
        return []
      }

      const userSession = getUserSession()
      if (!userSession) return []

      const { data, error } = await supabase
        .from('scraped_pages')
        .select('*')
        .eq('user_session', userSession)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) throw error
      setScrapedPages(data || [])
      return data || []
    } catch (error) {
      let errorMessage = 'Unknown error'
      let connectionErrorMessage = null
      
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        errorMessage = 'Failed to fetch - Network or CORS error'
        connectionErrorMessage = 'Unable to connect to Supabase database. Please check your internet connection, Supabase URL, API key, or potential CORS restrictions.'
      } else if (error instanceof Error) {
        errorMessage = error.message
        if (errorMessage.includes('NetworkError') || errorMessage.includes('fetch')) {
          connectionErrorMessage = 'Network error occurred. Please check your internet connection and Supabase configuration.'
        }
      }
      
      console.error('Error fetching scraped pages:', errorMessage)
      
      if (connectionErrorMessage) {
        setConnectionError(connectionErrorMessage)
      }
      
      setScrapedPages([])
      return []
    } finally {
      setLoading(false)
    }
  }

  const fetchCompetitorAnalyses = async () => {
    // Temporarily disabled until competitor_analyses table is created
    setCompetitorAnalyses([])
    return []
  }

  const getStatistics = async () => {
    try {
      // Check if Supabase is configured
      if (!isSupabaseConfigured()) {
        const defaultStats = {
          totalScraped: 0,
          successRate: 0,
          avgProcessingTime: 0,
          totalCompetitorAnalyses: 0,
          activeMonitors: 0
        }
        setStatistics(defaultStats)
        return defaultStats
      }

      const userSession = getUserSession()
      if (!userSession) return

      const { data: scrapedData, error: scrapedError } = await supabase
        .from('scraped_pages')
        .select('status, created_at')
        .eq('user_session', userSession)

      if (scrapedError) throw scrapedError

      const total = scrapedData?.length || 0
      const successful = scrapedData?.filter(p => p.status === 'completed').length || 0

      const newStats = {
        totalScraped: total,
        successRate: total > 0 ? Math.round((successful / total) * 100) : 0,
        avgProcessingTime: 0,
        totalCompetitorAnalyses: 0,
        activeMonitors: 0 // Will be implemented with monitoring feature
      }

      setStatistics(newStats)
      return newStats
    } catch (error) {
      let errorMessage = 'Unknown error'
      let connectionErrorMessage = null
      
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        errorMessage = 'Failed to fetch - Network or CORS error'
        connectionErrorMessage = 'Unable to connect to Supabase database. Please check your internet connection, Supabase URL, API key, or potential CORS restrictions.'
      } else if (error instanceof Error) {
        errorMessage = error.message
        if (errorMessage.includes('NetworkError') || errorMessage.includes('fetch')) {
          connectionErrorMessage = 'Network error occurred. Please check your internet connection and Supabase configuration.'
        }
      }
      
      console.error('Error getting statistics:', errorMessage)
      
      if (connectionErrorMessage) {
        setConnectionError(connectionErrorMessage)
      }
      
      const defaultStats = {
        totalScraped: 0,
        successRate: 0,
        avgProcessingTime: 0,
        totalCompetitorAnalyses: 0,
        activeMonitors: 0
      }
      setStatistics(defaultStats)
      return defaultStats
    }
  }

  const deletePage = async (id: string) => {
    try {
      const { error } = await supabase
        .from('scraped_pages')
        .delete()
        .eq('id', id)

      if (error) throw error
      
      setScrapedPages(prev => prev.filter(page => page.id !== id))
      await getStatistics()
    } catch (error) {
      console.error('Error deleting page:', error)
      throw error
    }
  }

  const deleteCompetitorAnalysis = async (_id: string) => {
    // Temporarily disabled until competitor_analyses table is created
    console.log('Competitor analysis deletion temporarily disabled')
  }

  useEffect(() => {
    const initializeData = async () => {
      try {
        // Only attempt to fetch data if Supabase is configured
        if (isSupabaseConfigured()) {
          await Promise.all([
            fetchScrapedPages(),
            getStatistics()
          ])
        } else {
          console.warn('Supabase not configured, skipping data initialization')
        }
        
        fetchCompetitorAnalyses()
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        console.error('Error initializing data:', errorMessage)
        setConnectionError('Failed to initialize data. The app will continue with limited functionality.')
      }
    }
    
    initializeData()
  }, [])

  return {
    scrapedPages,
    competitorAnalyses,
    statistics,
    loading,
    connectionError,
    fetchScrapedPages,
    fetchCompetitorAnalyses,
    getStatistics,
    deletePage,
    deleteCompetitorAnalysis
  }
}