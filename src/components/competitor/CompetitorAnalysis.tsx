import { useState } from 'react'
import { BarChart3, Plus, Trash2, Download, TrendingUp, Target, Award } from 'lucide-react'
import { Card, CardHeader, CardContent } from '../ui/Card'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Badge } from '../ui/Badge'
import { useWebScraper } from '../../hooks/useWebScraper'
import { useExport } from '../../hooks/useExport'
import { useDatabase } from '../../hooks/useDatabase'
import type { CompetitorAnalysis as CompetitorAnalysisType } from '../../lib/types'
import { validateUrl, formatDate, extractDomain } from '../../lib/utils'

export function CompetitorAnalysis() {
  const [analysisName, setAnalysisName] = useState('')
  const [competitorUrls, setCompetitorUrls] = useState<string[]>(['', ''])
  const [selectedAnalysis, setSelectedAnalysis] = useState<CompetitorAnalysisType | null>(null)
  
  const { performCompetitorAnalysis, loading, error } = useWebScraper()
  const { exportCompetitorAnalysis, exporting } = useExport()
  const { competitorAnalyses, fetchCompetitorAnalyses } = useDatabase()

  const addCompetitorField = () => {
    setCompetitorUrls([...competitorUrls, ''])
  }

  const removeCompetitorField = (index: number) => {
    if (competitorUrls.length > 2) {
      setCompetitorUrls(competitorUrls.filter((_, i) => i !== index))
    }
  }

  const updateCompetitorUrl = (index: number, value: string) => {
    const newUrls = [...competitorUrls]
    newUrls[index] = value
    setCompetitorUrls(newUrls)
  }

  const handleAnalysis = async () => {
    const validUrls = competitorUrls.filter(url => url.trim() && validateUrl(url.trim()))
    
    if (!analysisName.trim() || validUrls.length < 2) {
      return
    }

    try {
      const response = await performCompetitorAnalysis(validUrls, analysisName.trim())
      setSelectedAnalysis(response.data)
      await fetchCompetitorAnalyses()
    } catch (err) {
      console.error('Competitor analysis failed:', err)
    }
  }

  const validUrls = competitorUrls.filter(url => url.trim() && validateUrl(url.trim()))

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="p-3 bg-green-100 rounded-xl">
          <BarChart3 className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Competitor Analysis</h2>
          <p className="text-gray-600">Compare competitors and get strategic insights</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Analysis Setup */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900">New Analysis</h3>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Analysis Name"
                placeholder="e.g., E-commerce Competitors Q1 2024"
                value={analysisName}
                onChange={(e) => setAnalysisName(e.target.value)}
              />
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Competitor URLs (minimum 2)
                </label>
                <div className="space-y-3">
                  {competitorUrls.map((url, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="flex-1">
                        <Input
                          placeholder={`https://competitor${index + 1}.com`}
                          value={url}
                          onChange={(e) => updateCompetitorUrl(index, e.target.value)}
                          error={url && !validateUrl(url) ? 'Invalid URL' : undefined}
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeCompetitorField(index)}
                        disabled={competitorUrls.length <= 2}
                        className="flex-shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
                
                <div className="flex items-center justify-between mt-4">
                  <Button
                    variant="outline"
                    onClick={addCompetitorField}
                    size="sm"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Competitor
                  </Button>
                  
                  <Badge variant="info">{validUrls.length} valid URLs</Badge>
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-800 text-sm">{error}</p>
                </div>
              )}

              <Button
                onClick={handleAnalysis}
                loading={loading}
                disabled={!analysisName.trim() || validUrls.length < 2}
                className="w-full"
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                Start Competitor Analysis
              </Button>
            </CardContent>
          </Card>

          {/* Analysis Results */}
          {selectedAnalysis && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Analysis Results: {selectedAnalysis.name}
                  </h3>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      onClick={() => exportCompetitorAnalysis(selectedAnalysis, 'json')}
                      loading={exporting}
                      size="sm"
                    >
                      <Download className="w-4 h-4 mr-1" />
                      JSON
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => exportCompetitorAnalysis(selectedAnalysis, 'pdf')}
                      loading={exporting}
                      size="sm"
                    >
                      <Download className="w-4 h-4 mr-1" />
                      PDF
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Competitor Comparison Table */}
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-3">Competitor Comparison</h4>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Competitor
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            SEO Score
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Sentiment
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Content Type
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {selectedAnalysis.results.map((result: any, index: number) => (
                          <tr key={index}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {result.title || extractDomain(result.url)}
                                </div>
                                <div className="text-sm text-gray-500">{extractDomain(result.url)}</div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge variant={result.seo_score > 80 ? 'success' : result.seo_score > 60 ? 'warning' : 'error'}>
                                {result.seo_score}/100
                              </Badge>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge variant={result.sentiment_score > 0.6 ? 'success' : result.sentiment_score < 0.4 ? 'error' : 'warning'}>
                                {(result.sentiment_score * 100).toFixed(0)}%
                              </Badge>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {result.content_type}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Strategic Insights */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                      <h4 className="text-md font-semibold text-gray-900">Strengths</h4>
                    </div>
                    <ul className="space-y-2">
                      {selectedAnalysis.insights.strengths.map((strength, index) => (
                        <li key={index} className="text-sm text-gray-700 flex items-start">
                          <span className="w-2 h-2 bg-green-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                          {strength}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Target className="w-5 h-5 text-blue-600" />
                      <h4 className="text-md font-semibold text-gray-900">Opportunities</h4>
                    </div>
                    <ul className="space-y-2">
                      {selectedAnalysis.insights.opportunities.map((opportunity, index) => (
                        <li key={index} className="text-sm text-gray-700 flex items-start">
                          <span className="w-2 h-2 bg-blue-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                          {opportunity}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Award className="w-5 h-5 text-purple-600" />
                      <h4 className="text-md font-semibold text-gray-900">Recommendations</h4>
                    </div>
                    <ul className="space-y-2">
                      {selectedAnalysis.insights.recommendations.map((recommendation, index) => (
                        <li key={index} className="text-sm text-gray-700 flex items-start">
                          <span className="w-2 h-2 bg-purple-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                          {recommendation}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Market Position */}
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-3">Market Position Analysis</h4>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-gray-700">{selectedAnalysis.insights.market_position}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Previous Analyses */}
        <div>
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900">Previous Analyses</h3>
            </CardHeader>
            <CardContent>
              {competitorAnalyses.length === 0 ? (
                <div className="text-center py-8">
                  <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 text-sm">No analyses yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {competitorAnalyses.slice(0, 5).map((analysis) => (
                    <div
                      key={analysis.id}
                      className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => setSelectedAnalysis(analysis)}
                    >
                      <h4 className="font-medium text-gray-900 text-sm mb-1">
                        {analysis.name}
                      </h4>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{analysis.urls.length} competitors</span>
                        <span>{formatDate(analysis.created_at)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}