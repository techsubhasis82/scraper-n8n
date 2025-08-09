import { useState } from 'react'
import { StatisticsCards } from './StatisticsCards'
import { RecentActivity } from './RecentActivity'
import { PerformanceChart } from './PerformanceChart'
import { SearchHistoryModal } from './SearchHistoryModal.tsx'
import { useDatabase } from '../../hooks/useDatabase'
import type { ScrapedPage } from '../../lib/types'

export function Dashboard() {
  const { scrapedPages, statistics, loading } = useDatabase()
  const [selectedPage, setSelectedPage] = useState<ScrapedPage | null>(null)

  const handleViewDetails = (page: ScrapedPage) => {
    setSelectedPage(page)
  }

  const handleCloseModal = () => {
    setSelectedPage(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-600">Overview of your web scraping activities and insights</p>
      </div>

      {/* Statistics Cards */}
      <StatisticsCards statistics={statistics} loading={loading} />

      {/* Charts */}
      <PerformanceChart pages={scrapedPages} loading={loading} />

      {/* Search History */}
      <RecentActivity 
        pages={scrapedPages} 
        loading={loading} 
        onViewDetails={handleViewDetails}
      />

      {/* Search History Modal */}
      {selectedPage && (
        <SearchHistoryModal
          page={selectedPage}
          onClose={handleCloseModal}
        />
      )}
    </div>
  )
}