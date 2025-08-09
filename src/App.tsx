import { useState, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { Header } from './components/layout/Header'
import { Navigation } from './components/layout/Navigation'
import { Dashboard } from './components/dashboard/Dashboard'
import { SingleScraper } from './components/scraper/SingleScraper'
import { BulkCrawler } from './components/scraper/BulkCrawler'
import { GoogleMapsSearch } from './components/maps/GoogleMapsSearch'
import { CompetitorAnalysis } from './components/competitor/CompetitorAnalysis'
import { WebsiteMonitor } from './components/monitor/WebsiteMonitor'
import { Automation } from './components/automation/Automation'

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [darkMode, setDarkMode] = useState(false)
  const [initialized, setInitialized] = useState(false)

  // Initialize database tables on first load
  useEffect(() => {
    const initializeDatabase = async () => {
      try {
        // Initialize user session
        let session = localStorage.getItem('webscraper_session')
        if (!session) {
          session = crypto.randomUUID()
          localStorage.setItem('webscraper_session', session)
        }

        setInitialized(true)
      } catch (error) {
        console.log('Initializing user session...')
        setInitialized(true) // Continue anyway
      }
    }

    initializeDatabase()
  }, [])

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode
    setDarkMode(newDarkMode)
    
    // Apply dark mode class to document
    if (newDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    
    // Save preference to localStorage
    localStorage.setItem('darkMode', newDarkMode.toString())
  }

  // Initialize dark mode from localStorage on component mount
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('darkMode')
    if (savedDarkMode !== null) {
      const isDark = savedDarkMode === 'true'
      setDarkMode(isDark)
      if (isDark) {
        document.documentElement.classList.add('dark')
      }
    }
  }, [])

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />
      case 'single-scraper':
        return <SingleScraper />
      case 'bulk-crawler':
        return <BulkCrawler />
      case 'google-maps':
        return <GoogleMapsSearch />
      case 'competitor-analysis':
        return <CompetitorAnalysis />
      case 'website-monitor':
        return <WebsiteMonitor />
      case 'automation':
        return <Automation />
      default:
        return <Dashboard />
    }
  }

  if (!initialized) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Initializing WebScraper AI...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Header darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
      
      <div className="flex">
        <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
        
        <main className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            {renderActiveTab()}
          </div>
        </main>
      </div>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 5000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
    </div>
  )
}

export default App