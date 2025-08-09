import { 
  LayoutDashboard, 
  Globe, 
  Network, 
  BarChart3, 
  Monitor, 
  Zap,
  MapPin,
  ChevronRight
} from 'lucide-react'
import { cn } from '../../lib/utils'

const navigationItems = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    icon: LayoutDashboard,
    description: 'Overview & Statistics'
  },
  {
    id: 'single-scraper',
    name: 'Single Scraper',
    icon: Globe,
    description: 'Analyze any webpage'
  },
  {
    id: 'bulk-crawler',
    name: 'Bulk Crawler',
    icon: Network,
    description: 'Crawl multiple URLs'
  },
  {
    id: 'google-maps',
    name: 'Google Maps',
    icon: MapPin,
    description: 'Search places & businesses'
  },
  {
    id: 'competitor-analysis',
    name: 'Competitor Analysis',
    icon: BarChart3,
    description: 'Compare competitors'
  },
  {
    id: 'website-monitor',
    name: 'Website Monitor',
    icon: Monitor,
    description: 'Track changes'
  },
  {
    id: 'automation',
    name: 'Automation',
    icon: Zap,
    description: 'API & Webhooks'
  }
]

interface NavigationProps {
  activeTab: string
  onTabChange: (tab: string) => void
}

export function Navigation({ activeTab, onTabChange }: NavigationProps) {
  return (
    <nav className="bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 w-64 min-h-screen transition-colors duration-200">
      <div className="p-4">
        <h2 className="text-sm font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4">
          Navigation
        </h2>
        <div className="space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-3 text-left rounded-lg transition-all duration-200 group',
                  isActive 
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800' 
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
                )}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={cn(
                    'w-5 h-5',
                    isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-400'
                  )} />
                  <div>
                    <div className="font-medium text-sm">{item.name}</div>
                    <div className={cn(
                      'text-xs',
                      isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'
                    )}>
                      {item.description}
                    </div>
                  </div>
                </div>
                <ChevronRight className={cn(
                  'w-4 h-4 transition-transform duration-200',
                  isActive ? 'text-blue-600 dark:text-blue-400 rotate-90' : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-400'
                )} />
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}