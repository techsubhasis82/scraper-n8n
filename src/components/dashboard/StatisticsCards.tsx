import { TrendingUp, Target, Clock, BarChart3, Monitor } from 'lucide-react'
import { Card, CardContent } from '../ui/Card'
import type { Statistics } from '../../lib/types'

interface StatisticsCardsProps {
  statistics: Statistics
  loading: boolean
}

export function StatisticsCards({ statistics, loading }: StatisticsCardsProps) {
  const cards = [
    {
      title: 'Total Scraped',
      value: statistics.totalScraped.toLocaleString(),
      icon: TrendingUp,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      change: '+12%',
      changeType: 'positive' as const
    },
    {
      title: 'Success Rate',
      value: `${statistics.successRate}%`,
      icon: Target,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      change: '+5%',
      changeType: 'positive' as const
    },
    {
      title: 'Avg Processing Time',
      value: `${statistics.avgProcessingTime}ms`,
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      change: '-8%',
      changeType: 'negative' as const
    },
    {
      title: 'Competitor Analyses',
      value: statistics.totalCompetitorAnalyses.toString(),
      icon: BarChart3,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      change: '+3',
      changeType: 'positive' as const
    },
    {
      title: 'Active Monitors',
      value: statistics.activeMonitors.toString(),
      icon: Monitor,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      change: '0',
      changeType: 'neutral' as const
    }
  ]

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {[...Array(5)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-gray-200 rounded mb-4"></div>
              <div className="h-8 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-16"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
      {cards.map((card, index) => {
        const Icon = card.icon
        return (
          <Card key={index} hover>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{card.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{card.value}</p>
                  <div className="flex items-center mt-2">
                    <span className={`text-sm font-medium ${
                      card.changeType === 'positive' ? 'text-green-600' : 
                      card.changeType === 'negative' ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {card.change}
                    </span>
                    <span className="text-sm text-gray-500 ml-1">vs last week</span>
                  </div>
                </div>
                <div className={`p-3 rounded-lg ${card.bgColor}`}>
                  <Icon className={`w-6 h-6 ${card.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}