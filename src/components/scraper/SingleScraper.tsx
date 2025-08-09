import { useState } from 'react'
import { Globe, Search, Download, Eye, ExternalLink, Clock, Target, FileText } from 'lucide-react'
import { Card, CardContent } from '../ui/Card'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Badge } from '../ui/Badge'
import { ProgressBar } from '../ui/ProgressBar'
import { useWebScraper } from '../../hooks/useWebScraper'
import { useExport } from '../../hooks/useExport'
import type { ScrapedPage } from '../../lib/types'
import { validateUrl, formatDate, getSentimentLabel, getContentTypeIcon } from '../../lib/utils'

export function SingleScraper() {
  const [url, setUrl] = useState('')
  const [result, setResult] = useState<ScrapedPage | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'content' | 'analysis' | 'seo'>('overview')
  
  const { scrapeSingle, loading, progress, error } = useWebScraper()
  const { exportToJSON, exportToCSV, exportToPDF, exporting } = useExport()

  const handleScrape = async () => {
    if (!validateUrl(url)) {
      return
    }

    try {
      const response = await scrapeSingle(url)
      setResult(response.data)
      setActiveTab('overview')
    } catch (err) {
      console.error('Scraping failed:', err)
    }
  }

  const handleExport = (format: 'json' | 'csv' | 'pdf') => {
    if (!result) return
    
    const filename = `scraped-${new URL(result.url).hostname}-${Date.now()}`
    
    switch (format) {
      case 'json':
        exportToJSON([result], filename)
        break
      case 'csv':
        exportToCSV([result], filename)
        break
      case 'pdf':
        exportToPDF([result], filename)
        break
    }
  }

  const tabs = [
    { id: 'overview', name: 'Overview', icon: Eye },
    { id: 'content', name: 'Content', icon: FileText },
    { id: 'analysis', name: 'AI Analysis', icon: Target },
    { id: 'seo', name: 'SEO', icon: Search }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="p-3 bg-blue-100 rounded-xl">
          <Globe className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Single Page Scraper</h2>
          <p className="text-gray-600">Analyze any webpage with AI-powered insights</p>
        </div>
      </div>

      {/* Scraping Form */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            <Input
              label="Website URL"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              icon={<Globe className="w-4 h-4 text-gray-400" />}
              error={url && !validateUrl(url) ? 'Please enter a valid URL' : undefined}
            />
            
            {loading && (
              <div className="space-y-2">
                <ProgressBar value={progress} showLabel variant="default" />
                <p className="text-sm text-gray-600 text-center">
                  {progress < 50 ? 'Initializing scraper...' : 
                   progress < 75 ? 'Extracting content...' : 
                   progress < 90 ? 'Analyzing with AI...' : 'Finalizing results...'}
                </p>
              </div>
            )}

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800 text-sm">{error}</p>
              </div>
            )}

            <div className="flex space-x-3">
              <Button
                onClick={handleScrape}
                loading={loading}
                disabled={!url || !validateUrl(url)}
                className="flex-1"
              >
                <Search className="w-4 h-4 mr-2" />
                Scrape & Analyze
              </Button>
              
              {result && (
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => handleExport('json')}
                    loading={exporting}
                    size="sm"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    JSON
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleExport('csv')}
                    loading={exporting}
                    size="sm"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    CSV
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleExport('pdf')}
                    loading={exporting}
                    size="sm"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    PDF
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Result Header */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-2xl">{getContentTypeIcon(result.content_type)}</span>
                    <h3 className="text-xl font-bold text-gray-900">{result.title}</h3>
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
                    <a 
                      href={result.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center hover:text-blue-600"
                    >
                      <ExternalLink className="w-4 h-4 mr-1" />
                      {result.url}
                    </a>
                    <span className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {formatDate(result.created_at)}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    {result.sentiment_score && (
                      <Badge variant={getSentimentLabel(result.sentiment_score).toLowerCase() as any}>
                        {getSentimentLabel(result.sentiment_score)}
                      </Badge>
                    )}
                    {result.seo_score && (
                      <Badge variant={result.seo_score > 80 ? 'success' : result.seo_score > 60 ? 'warning' : 'error'}>
                        SEO: {result.seo_score}/100
                      </Badge>
                    )}
                    {result.reading_time && (
                      <Badge variant="info">
                        {result.reading_time} min read
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.name}</span>
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Tab Content */}
          <Card>
            <CardContent className="p-6">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-3">Page Summary</h4>
                    <p className="text-gray-700 leading-relaxed">
                      {result.ai_summary || result.meta_description || 'No summary available.'}
                    </p>
                  </div>
                  
                  {result.keywords.length > 0 && (
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-3">Keywords</h4>
                      <div className="flex flex-wrap gap-2">
                        {result.keywords.map((keyword, index) => (
                          <Badge key={index} variant="default">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {result.headings.length > 0 && (
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-3">Page Structure</h4>
                      <div className="space-y-2">
                        {result.headings.slice(0, 10).map((heading, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <Badge size="sm" variant="info">H{heading.level}</Badge>
                            <span className="text-gray-700">{heading.text}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'content' && (
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-900">Extracted Content</h4>
                  <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
                    <pre className="whitespace-pre-wrap text-sm text-gray-700">
                      {result.raw_content || 'No content extracted.'}
                    </pre>
                  </div>
                </div>
              )}

              {activeTab === 'analysis' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-gray-900">
                        {result.sentiment_score ? (result.sentiment_score * 100).toFixed(0) : 'N/A'}
                      </div>
                      <div className="text-sm text-gray-600">Sentiment Score</div>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-gray-900">
                        {result.reading_time || 'N/A'}
                      </div>
                      <div className="text-sm text-gray-600">Reading Time (min)</div>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-gray-900">
                        {result.raw_content?.split(' ').length || 0}
                      </div>
                      <div className="text-sm text-gray-600">Word Count</div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-3">AI Insights</h4>
                    <p className="text-gray-700">
                      {result.ai_summary || 'AI analysis not available for this page.'}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'seo' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-3">SEO Score</h4>
                      <div className="text-center p-6 bg-gray-50 rounded-lg">
                        <div className="text-4xl font-bold text-gray-900 mb-2">
                          {result.seo_score || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-600">out of 100</div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-3">Page Metrics</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Title Length</span>
                          <span className="font-medium">{result.title?.length || 0} chars</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Description Length</span>
                          <span className="font-medium">{result.meta_description?.length || 0} chars</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Headings Count</span>
                          <span className="font-medium">{result.headings.length}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Links Count</span>
                          <span className="font-medium">{result.links.length}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Images Count</span>
                          <span className="font-medium">{result.images.length}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}