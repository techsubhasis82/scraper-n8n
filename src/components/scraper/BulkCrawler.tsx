import { useState } from 'react'
import { Network, Plus, Trash2, Download, Play } from 'lucide-react'
import { Card, CardHeader, CardContent } from '../ui/Card'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Badge } from '../ui/Badge'
import { ProgressBar } from '../ui/ProgressBar'
import { useWebScraper } from '../../hooks/useWebScraper'
import { useExport } from '../../hooks/useExport'
import type { ScrapedPage } from '../../lib/types'
import { validateUrl, formatDate, extractDomain } from '../../lib/utils'

export function BulkCrawler() {
  const [urls, setUrls] = useState<string[]>([''])
  const [results, setResults] = useState<ScrapedPage[]>([])
  
  const { scrapeBulk, loading, progress, error } = useWebScraper()
  const { exportToJSON, exportToCSV, exportToPDF, exporting } = useExport()

  const addUrlField = () => {
    setUrls([...urls, ''])
  }

  const removeUrlField = (index: number) => {
    if (urls.length > 1) {
      setUrls(urls.filter((_, i) => i !== index))
    }
  }

  const updateUrl = (index: number, value: string) => {
    const newUrls = [...urls]
    newUrls[index] = value
    setUrls(newUrls)
  }

  const handleBulkScrape = async () => {
    const validUrls = urls.filter(url => url.trim() && validateUrl(url.trim()))
    
    if (validUrls.length === 0) {
      return
    }

    try {
      const response = await scrapeBulk(validUrls)
      setResults(response.results || [])
    } catch (err) {
      console.error('Bulk scraping failed:', err)
    }
  }

  const handleExport = (format: 'json' | 'csv' | 'pdf') => {
    if (results.length === 0) return
    
    const filename = `bulk-scrape-${Date.now()}`
    
    switch (format) {
      case 'json':
        exportToJSON(results, filename)
        break
      case 'csv':
        exportToCSV(results, filename)
        break
      case 'pdf':
        exportToPDF(results, filename)
        break
    }
  }

  const validUrls = urls.filter(url => url.trim() && validateUrl(url.trim()))
  const successfulResults = results.filter(r => r.status === 'completed')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="p-3 bg-purple-100 rounded-xl">
          <Network className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Bulk Crawler</h2>
          <p className="text-gray-600">Scrape multiple websites simultaneously</p>
        </div>
      </div>

      {/* URL Input Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Target URLs</h3>
            <Badge variant="info">{validUrls.length} valid URLs</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {urls.map((url, index) => (
            <div key={index} className="flex items-center space-x-3">
              <div className="flex-1">
                <Input
                  placeholder={`https://example${index + 1}.com`}
                  value={url}
                  onChange={(e) => updateUrl(index, e.target.value)}
                  error={url && !validateUrl(url) ? 'Invalid URL' : undefined}
                />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeUrlField(index)}
                disabled={urls.length === 1}
                className="flex-shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
          
          <div className="flex items-center justify-between pt-4">
            <Button
              variant="outline"
              onClick={addUrlField}
              size="sm"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add URL
            </Button>
            
            <div className="flex space-x-3">
              <Button
                onClick={handleBulkScrape}
                loading={loading}
                disabled={validUrls.length === 0}
              >
                <Play className="w-4 h-4 mr-2" />
                Start Bulk Scrape
              </Button>
              
              {results.length > 0 && (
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

      {/* Progress Section */}
      {loading && (
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-lg font-semibold text-gray-900">Processing URLs</h4>
                <Badge variant="info">
                  {Math.round((progress / 100) * validUrls.length)} / {validUrls.length}
                </Badge>
              </div>
              <ProgressBar value={progress} showLabel variant="default" />
              <p className="text-sm text-gray-600 text-center">
                Scraping {validUrls.length} websites...
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error Display */}
      {error && (
        <Card>
          <CardContent className="p-6">
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results Section */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Scraping Results</h3>
              <div className="flex space-x-2">
                <Badge variant="success">{successfulResults.length} successful</Badge>
                <Badge variant="error">{results.filter(r => r.status === 'failed').length} failed</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {results.map((result, _index) => (
                <div
                  key={result.id}
                  className={`p-4 rounded-lg border ${
                    result.status === 'completed'
                      ? 'border-green-200 bg-green-50' 
                      : 'border-red-200 bg-red-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Badge variant={result.status === 'completed' ? 'success' : 'error'} size="sm">
                          {result.status === 'completed' ? 'Success' : 'Failed'}
                        </Badge>
                        <h4 className="font-medium text-gray-900">
                          {result.title || extractDomain(result.url)}
                        </h4>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-2">{result.url}</p>
                      
                      {result.status === 'completed' ? (
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          {result.seo_score && (
                            <span>SEO: {result.seo_score}/100</span>
                          )}
                          {result.sentiment_score && (
                            <span>Sentiment: {(result.sentiment_score * 100).toFixed(0)}%</span>
                          )}
                          {result.reading_time && (
                            <span>Reading: {result.reading_time}min</span>
                          )}
                          <span>Processed: {formatDate(result.created_at)}</span>
                        </div>
                      ) : (
                        <p className="text-sm text-red-600">
                          {result.error_message || 'Scraping failed'}
                        </p>
                      )}
                    </div>
                    
                    {result.processing_time && (
                      <Badge variant="info" size="sm">
                        {result.processing_time}ms
                      </Badge>
                    )}
                  </div>
                  
                  {result.status === 'completed' && result.ai_summary && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <p className="text-sm text-gray-700 line-clamp-2">
                        {result.ai_summary}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}