import { X, ExternalLink, Calendar, Hash, TrendingUp, FileText, Download, Copy, Check } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import type { ScrapedPage } from '../../lib/types'
import { formatDate, getSentimentLabel, getContentTypeIcon } from '../../lib/utils'
import { useExport } from '../../hooks/useExport'
import toast from 'react-hot-toast'

interface SearchHistoryModalProps {
  page: ScrapedPage
  onClose: () => void
}

export function SearchHistoryModal({ page, onClose }: SearchHistoryModalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'content' | 'analysis' | 'seo'>('overview')
  const [copied, setCopied] = useState(false)
  const { exportToJSON, exportToCSV, exportToPDF, exporting } = useExport()

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      toast.success('Copied to clipboard!')
    } catch (err) {
      toast.error('Failed to copy')
    }
  }

  const handleExport = (format: 'json' | 'csv' | 'pdf') => {
    const filename = `scraped-${new URL(page.url).hostname}-${Date.now()}`
    
    switch (format) {
      case 'json':
        exportToJSON([page], filename)
        break
      case 'csv':
        exportToCSV([page], filename)
        break
      case 'pdf':
        exportToPDF([page], filename)
        break
    }
  }

  const tabs = [
    { id: 'overview', name: 'Overview', icon: FileText },
    { id: 'content', name: 'Content', icon: Hash },
    { id: 'analysis', name: 'AI Analysis', icon: TrendingUp },
    { id: 'seo', name: 'SEO', icon: TrendingUp }
  ]

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">{getContentTypeIcon(page.content_type)}</span>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{page.title}</h2>
              <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                <a 
                  href={page.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center hover:text-blue-600"
                >
                  <ExternalLink className="w-4 h-4 mr-1" />
                  {page.url}
                </a>
                <span className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  {formatDate(page.created_at)}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Export Buttons */}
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
            
            <Button variant="ghost" onClick={onClose} size="sm">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Status and Metrics */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <Badge variant={page.status === 'completed' ? 'success' : 'error'}>
              {page.status === 'completed' ? 'Completed' : 'Failed'}
            </Badge>
            
            {page.sentiment_score && (
              <Badge variant={getSentimentLabel(page.sentiment_score).toLowerCase() as any}>
                Sentiment: {getSentimentLabel(page.sentiment_score)}
              </Badge>
            )}
            
            {page.seo_score && (
              <Badge variant={page.seo_score > 80 ? 'success' : page.seo_score > 60 ? 'warning' : 'error'}>
                SEO: {page.seo_score}/100
              </Badge>
            )}
            
            {page.reading_time && (
              <Badge variant="info">
                {page.reading_time} min read
              </Badge>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 px-6">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 py-3 px-1 border-b-2 font-medium text-sm ${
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
        <div className="p-6 overflow-y-auto max-h-96">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-3">Page Summary</h4>
                <p className="text-gray-700 leading-relaxed">
                  {page.ai_summary || page.meta_description || 'No summary available.'}
                </p>
              </div>
              
              {page.keywords && page.keywords.length > 0 && (
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">Keywords</h4>
                  <div className="flex flex-wrap gap-2">
                    {page.keywords.map((keyword, index) => (
                      <Badge key={index} variant="default">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {page.headings && page.headings.length > 0 && (
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">Page Structure</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {page.headings.slice(0, 15).map((heading, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <Badge size="sm" variant="info">H{heading.level}</Badge>
                        <span className="text-gray-700 text-sm">{heading.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'content' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-lg font-semibold text-gray-900">Extracted Content</h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(page.raw_content || '')}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 max-h-80 overflow-y-auto">
                <pre className="whitespace-pre-wrap text-sm text-gray-700">
                  {page.raw_content || 'No content extracted.'}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'analysis' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-900">
                    {page.sentiment_score ? (page.sentiment_score * 100).toFixed(0) : 'N/A'}
                  </div>
                  <div className="text-sm text-gray-600">Sentiment Score</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-900">
                    {page.reading_time || 'N/A'}
                  </div>
                  <div className="text-sm text-gray-600">Reading Time (min)</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-900">
                    {page.raw_content?.split(' ').length || 0}
                  </div>
                  <div className="text-sm text-gray-600">Word Count</div>
                </div>
              </div>
              
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-3">AI Insights</h4>
                <p className="text-gray-700 leading-relaxed">
                  {page.ai_summary || 'AI analysis not available for this page.'}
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
                      {page.seo_score || 'N/A'}
                    </div>
                    <div className="text-sm text-gray-600">out of 100</div>
                  </div>
                </div>
                
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">Page Metrics</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Title Length</span>
                      <span className="font-medium">{page.title?.length || 0} chars</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Description Length</span>
                      <span className="font-medium">{page.meta_description?.length || 0} chars</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Headings Count</span>
                      <span className="font-medium">{page.headings?.length || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Links Count</span>
                      <span className="font-medium">{page.links?.length || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Images Count</span>
                      <span className="font-medium">{page.images?.length || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}