import { useState } from 'react'
import { MapPin, Search, Download, Navigation, Star, Phone, Globe, Clock } from 'lucide-react'
import { Card, CardHeader, CardContent } from '../ui/Card'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Badge } from '../ui/Badge'
import { ProgressBar } from '../ui/ProgressBar'
import { useGoogleMapsSearch } from '../../hooks/useGoogleMapsSearch'
import { useExport } from '../../hooks/useExport'
import type { GoogleMapsResult } from '../../lib/types'
import { formatDate, truncateText } from '../../lib/utils'

export function GoogleMapsSearch() {
  const [searchQuery, setSearchQuery] = useState('')
  const [location, setLocation] = useState('')
  const [maxResults, setMaxResults] = useState(20)
  const [minRating, setMinRating] = useState(0)
  const [priceLevel, setPriceLevel] = useState('any')
  const [includeReviews, setIncludeReviews] = useState(true)
  const [includePhotos, setIncludePhotos] = useState(false)
  const [openNow, setOpenNow] = useState(false)
  const [results, setResults] = useState<GoogleMapsResult[]>([])
  const [selectedResult, setSelectedResult] = useState<GoogleMapsResult | null>(null)
  
  const { searchGoogleMaps, loading, progress, error } = useGoogleMapsSearch()
  const { exportToJSON, exportToCSV, exportToPDF, exporting } = useExport()

  const handleSearch = async () => {
    if (!searchQuery.trim() || !location.trim()) {
      return
    }

    try {
      const response = await searchGoogleMaps(searchQuery.trim(), location.trim(), {
        max_results: maxResults,
        min_rating: minRating,
        price_level: priceLevel === 'any' ? undefined : parseInt(priceLevel),
        include_reviews: includeReviews,
        include_photos: includePhotos,
        open_now: openNow
      })
      setResults(response.results || [])
    } catch (err) {
      console.error('Google Maps search failed:', err)
    }
  }

  const handleExport = (format: 'json' | 'csv' | 'pdf') => {
    if (results.length === 0) return
    
    const filename = `google-maps-${searchQuery.replace(/\s+/g, '-')}-${Date.now()}`
    
    switch (format) {
      case 'json':
        exportToJSON(results, filename)
        break
      case 'csv':
        exportToCSV(results as any, filename)
        break
      case 'pdf':
        exportToPDF(results as any, filename)
        break
    }
  }

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return 'text-green-600 bg-green-50'
    if (rating >= 4.0) return 'text-blue-600 bg-blue-50'
    if (rating >= 3.5) return 'text-yellow-600 bg-yellow-50'
    return 'text-red-600 bg-red-50'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="p-3 bg-red-100 rounded-xl">
          <MapPin className="w-6 h-6 text-red-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Google Maps Search</h2>
          <p className="text-gray-600">Search for businesses, places, and locations</p>
        </div>
      </div>

      {/* Search Form */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-gray-900">Search Parameters</h3>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Search Query"
              placeholder="e.g., restaurants, hotels, gas stations"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={<Search className="w-4 h-4 text-gray-400" />}
            />
            <Input
              label="Location"
              placeholder="e.g., New York, NY or Times Square"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              icon={<Navigation className="w-4 h-4 text-gray-400" />}
            />
          </div>
          
          {/* Search Criteria */}
          <div className="border-t border-gray-200 pt-4">
            <h4 className="text-md font-semibold text-gray-900 mb-3">Search Criteria</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Number of Places
                </label>
                <input
                  type="number"
                  value={maxResults}
                  onChange={(e) => setMaxResults(Math.max(1, Math.min(500, parseInt(e.target.value) || 20)))}
                  min="1"
                  max="500"
                  placeholder="e.g., 25"
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">Enter 1-500 places (default: 20)</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Minimum Rating
                </label>
                <select
                  value={minRating}
                  onChange={(e) => setMinRating(parseFloat(e.target.value))}
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value={0}>Any rating</option>
                  <option value={3.0}>3.0+ stars</option>
                  <option value={3.5}>3.5+ stars</option>
                  <option value={4.0}>4.0+ stars</option>
                  <option value={4.5}>4.5+ stars</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price Level
                </label>
                <select
                  value={priceLevel}
                  onChange={(e) => setPriceLevel(e.target.value)}
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="any">Any price</option>
                  <option value="1">$ (Inexpensive)</option>
                  <option value="2">$$ (Moderate)</option>
                  <option value="3">$$$ (Expensive)</option>
                  <option value="4">$$$$ (Very Expensive)</option>
                </select>
              </div>
            </div>
            
            {/* Additional Options */}
            <div className="mt-4 space-y-3">
              <h5 className="text-sm font-medium text-gray-700">Additional Options</h5>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={includeReviews}
                    onChange={(e) => setIncludeReviews(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Include Reviews</span>
                </label>
                
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={includePhotos}
                    onChange={(e) => setIncludePhotos(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Include Photos</span>
                </label>
                
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={openNow}
                    onChange={(e) => setOpenNow(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Open Now Only</span>
                </label>
              </div>
            </div>
          </div>


          <div className="flex space-x-3">
            <Button
              onClick={handleSearch}
              loading={loading}
              disabled={!searchQuery.trim() || !location.trim()}
              className="flex-1"
            >
              <Search className="w-4 h-4 mr-2" />
              Search Google Maps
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
        </CardContent>
      </Card>

      {/* Results */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Search Results</h3>
              <div className="flex items-center space-x-2">
                <Badge variant="warning" size="sm">Mock Data</Badge>
                <Badge variant="info">{results.length} places found</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {results.map((result, index) => (
                <div
                  key={index}
                  className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedResult(result)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">
                        {result.name}
                      </h4>
                      <p className="text-sm text-gray-600 mb-2">
                        {result.category}
                      </p>
                      <div className="flex items-center space-x-2 mb-2">
                        {result.rating && (
                          <div className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${getRatingColor(result.rating)}`}>
                            <Star className="w-3 h-3 mr-1" />
                            {result.rating}
                          </div>
                        )}
                        {result.reviews_count && (
                          <span className="text-xs text-gray-500">
                            ({result.reviews_count} reviews)
                          </span>
                        )}
                      </div>
                    </div>
                    {result.price_level && (
                      <Badge variant="default" size="sm">
                        {'$'.repeat(result.price_level)}
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-2 text-sm text-gray-600">
                    {result.address && (
                      <div className="flex items-start">
                        <MapPin className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                        <span>{truncateText(result.address, 60)}</span>
                      </div>
                    )}
                    
                    {result.phone && (
                      <div className="flex items-center">
                        <Phone className="w-4 h-4 mr-2 flex-shrink-0" />
                        <span>{result.phone}</span>
                      </div>
                    )}
                    
                    {result.website && (
                      <div className="flex items-center">
                        <Globe className="w-4 h-4 mr-2 flex-shrink-0" />
                        <a 
                          href={result.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Visit Website
                        </a>
                      </div>
                    )}

                    {result.hours && (
                      <div className="flex items-start">
                        <Clock className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                        <div>
                          <span className={`font-medium ${result.is_open ? 'text-green-600' : 'text-red-600'}`}>
                            {result.is_open ? 'Open' : 'Closed'}
                          </span>
                          {result.hours.today && (
                            <span className="ml-2 text-gray-500">
                              {result.hours.today}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {result.description && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <p className="text-sm text-gray-700 line-clamp-2">
                        {truncateText(result.description, 120)}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Detailed Result Modal */}
      {selectedResult && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{selectedResult.name}</h2>
                <p className="text-gray-600">{selectedResult.category}</p>
              </div>
              <Button variant="ghost" onClick={() => setSelectedResult(null)} size="sm">
                ×
              </Button>
            </div>

            <div className="p-6 overflow-y-auto max-h-96">
              <div className="space-y-6">
                {/* Rating and Reviews */}
                {selectedResult.rating && (
                  <div className="flex items-center space-x-4">
                    <div className={`flex items-center px-3 py-2 rounded-lg ${getRatingColor(selectedResult.rating)}`}>
                      <Star className="w-4 h-4 mr-2" />
                      <span className="font-semibold">{selectedResult.rating}</span>
                    </div>
                    {selectedResult.reviews_count && (
                      <span className="text-gray-600">
                        Based on {selectedResult.reviews_count} reviews
                      </span>
                    )}
                  </div>
                )}

                {/* Contact Information */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900">Contact Information</h4>
                  {selectedResult.address && (
                    <div className="flex items-start">
                      <MapPin className="w-5 h-5 mr-3 mt-0.5 text-gray-400" />
                      <span>{selectedResult.address}</span>
                    </div>
                  )}
                  {selectedResult.phone && (
                    <div className="flex items-center">
                      <Phone className="w-5 h-5 mr-3 text-gray-400" />
                      <span>{selectedResult.phone}</span>
                    </div>
                  )}
                  {selectedResult.website && (
                    <div className="flex items-center">
                      <Globe className="w-5 h-5 mr-3 text-gray-400" />
                      <a 
                        href={selectedResult.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        {selectedResult.website}
                      </a>
                    </div>
                  )}
                </div>

                {/* Hours */}
                {selectedResult.hours && (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-gray-900">Hours</h4>
                    <div className="flex items-center">
                      <Clock className="w-5 h-5 mr-3 text-gray-400" />
                      <div>
                        <span className={`font-medium ${selectedResult.is_open ? 'text-green-600' : 'text-red-600'}`}>
                          {selectedResult.is_open ? 'Open Now' : 'Closed'}
                        </span>
                        {selectedResult.hours.today && (
                          <span className="ml-2 text-gray-600">
                            {selectedResult.hours.today}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Description */}
                {selectedResult.description && (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-gray-900">Description</h4>
                    <p className="text-gray-700 leading-relaxed">
                      {selectedResult.description}
                    </p>
                  </div>
                )}

                {/* Recent Reviews */}
                {selectedResult.recent_reviews && selectedResult.recent_reviews.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-gray-900">Recent Reviews</h4>
                    <div className="space-y-3">
                      {selectedResult.recent_reviews.slice(0, 3).map((review, index) => (
                        <div key={index} className="p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <span className="font-medium text-sm">{review.author}</span>
                              <div className="flex items-center">
                                <Star className="w-3 h-3 text-yellow-500 mr-1" />
                                <span className="text-sm">{review.rating}</span>
                              </div>
                            </div>
                            <span className="text-xs text-gray-500">
                              {formatDate(review.date)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700">
                            {truncateText(review.text, 150)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}