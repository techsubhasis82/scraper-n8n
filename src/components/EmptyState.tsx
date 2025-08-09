import { Globe, Sparkles } from 'lucide-react'

export function EmptyState() {
  return (
    <div className="text-center py-16">
      <div className="relative mb-8">
        <div className="w-24 h-24 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center mx-auto mb-4">
          <Globe className="w-12 h-12 text-primary-600" />
        </div>
        <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center animate-bounce-slow">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
      </div>
      
      <h3 className="text-2xl font-bold text-gray-800 mb-4">
        Ready to Analyze the Web
      </h3>
      <p className="text-gray-600 max-w-md mx-auto leading-relaxed">
        Enter any URL above to start scraping and analyzing web content with AI-powered insights. 
        Get summaries, sentiment analysis, and key information extraction.
      </p>
      
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
        <div className="bg-white/50 p-4 rounded-xl border border-white/20">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
            <span className="text-blue-600 font-bold">📊</span>
          </div>
          <h4 className="font-semibold text-gray-800 mb-1">Content Analysis</h4>
          <p className="text-sm text-gray-600">Extract and analyze text content</p>
        </div>
        
        <div className="bg-white/50 p-4 rounded-xl border border-white/20">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
            <span className="text-green-600 font-bold">🎯</span>
          </div>
          <h4 className="font-semibold text-gray-800 mb-1">Smart Summaries</h4>
          <p className="text-sm text-gray-600">AI-generated content summaries</p>
        </div>
        
        <div className="bg-white/50 p-4 rounded-xl border border-white/20">
          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-2">
            <span className="text-purple-600 font-bold">💭</span>
          </div>
          <h4 className="font-semibold text-gray-800 mb-1">Sentiment Detection</h4>
          <p className="text-sm text-gray-600">Understand content emotion</p>
        </div>
      </div>
    </div>
  )
}