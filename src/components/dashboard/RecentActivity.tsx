import { ExternalLink, Clock, CheckCircle, XCircle, Eye } from 'lucide-react'
import { Card, CardHeader, CardContent } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import type { ScrapedPage } from '../../lib/types'
import { formatDate, extractDomain, getSentimentLabel, truncateText } from '../../lib/utils'

interface RecentActivityProps {
  pages: ScrapedPage[]
  loading: boolean
  onViewDetails: (page: ScrapedPage) => void
}

export function RecentActivity({ pages, loading, onViewDetails }: RecentActivityProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse flex items-center space-x-4">
                <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-32"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  const recentPages = pages.slice(0, 20)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Search History</h3>
          <Badge variant="info">{pages.length} total</Badge>
        </div>
      </CardHeader>
      <CardContent>
        {recentPages.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-gray-400" />
            </div>
            <h4 className="text-lg font-medium text-gray-900 mb-2">No activity yet</h4>
            <p className="text-gray-500">Start scraping websites to see your activity here.</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {recentPages.map((page) => (
              <div key={page.id} className="flex items-start space-x-4 p-4 rounded-lg hover:bg-gray-50 transition-colors border border-gray-100">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  page.status === 'completed' ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  {page.status === 'completed' ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600" />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <h4 className="text-sm font-medium text-gray-900 truncate">
                      {truncateText(page.title || 'Untitled Page', 50)}
                    </h4>
                    {page.sentiment_score && (
                      <Badge 
                        variant={getSentimentLabel(page.sentiment_score).toLowerCase() as any}
                        size="sm"
                      >
                        {getSentimentLabel(page.sentiment_score)}
                      </Badge>
                    )}
                  </div>
                  
                  {page.ai_summary && (
                    <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                      {truncateText(page.ai_summary, 120)}
                    </p>
                  )}
                  
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span className="flex items-center">
                      <ExternalLink className="w-3 h-3 mr-1" />
                      {truncateText(extractDomain(page.url), 25)}
                    </span>
                    <span className="flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {formatDate(page.created_at)}
                    </span>
                    {page.seo_score && (
                      <span>SEO: {page.seo_score}/100</span>
                    )}
                    {page.reading_time && (
                      <span>{page.reading_time}min read</span>
                    )}
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onViewDetails(page)}
                  className="flex-shrink-0"
                  title="View Details"
                >
                  <Eye className="w-4 h-4" />
                </Button>
              </div>
            ))}
            
            {pages.length > 20 && (
              <div className="text-center pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-500">
                  Showing 20 of {pages.length} results
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}