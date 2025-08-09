import { ExternalLink, Calendar, Hash, TrendingUp, FileText, Trash2 } from 'lucide-react'
import { ScrapedData } from '../lib/supabase'

interface ScrapedDataCardProps {
  data: ScrapedData
  onDelete: (id: string) => void
}

export function ScrapedDataCard({ data, onDelete }: ScrapedDataCardProps) {
  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-600 bg-green-50'
      case 'negative': return 'text-red-600 bg-red-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return '😊'
      case 'negative': return '😞'
      default: return '😐'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="glass-card rounded-2xl p-6 hover:shadow-2xl transition-all duration-300 group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-primary-600 transition-colors">
            {data.title}
          </h3>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
            <ExternalLink className="w-4 h-4" />
            <a 
              href={data.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="hover:text-primary-600 transition-colors truncate max-w-xs"
            >
              {data.url}
            </a>
          </div>
        </div>
        <button
          onClick={() => data.id && onDelete(data.id)}
          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200"
          title="Delete"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Summary</span>
          </div>
          <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 p-3 rounded-lg">
            {data.summary || 'No summary available'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-gray-500" />
              <span className="text-xs font-medium text-gray-700">Sentiment</span>
            </div>
            <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getSentimentColor(data.sentiment)}`}>
              <span>{getSentimentIcon(data.sentiment)}</span>
              {data.sentiment}
            </div>
          </div>

          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Hash className="w-4 h-4 text-gray-500" />
              <span className="text-xs font-medium text-gray-700">Word Count</span>
            </div>
            <span className="text-lg font-bold text-gray-800">{data.word_count.toLocaleString()}</span>
          </div>
        </div>

        {data.keywords && data.keywords.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Hash className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Keywords</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {data.keywords.slice(0, 6).map((keyword, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-primary-50 text-primary-700 text-xs rounded-full font-medium"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 text-xs text-gray-500 pt-2 border-t border-gray-100">
          <Calendar className="w-3 h-3" />
          <span>Scraped {formatDate(data.scraped_at)}</span>
        </div>
      </div>
    </div>
  )
}