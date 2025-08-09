import { useState } from 'react'
import { Monitor, Plus, Play, Pause, Trash2, Bell, Clock } from 'lucide-react'
import { Card, CardHeader, CardContent } from '../ui/Card'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Badge } from '../ui/Badge'
import { validateUrl, formatDate, extractDomain } from '../../lib/utils'

interface WebsiteMonitorData {
  id: string
  url: string
  name: string
  check_interval: number
  last_check: string | null
  changes_detected: number
  webhook_url: string | null
  active: boolean
  created_at: string
}

export function WebsiteMonitor() {
  const [monitors, setMonitors] = useState<WebsiteMonitorData[]>([])
  const [newMonitor, setNewMonitor] = useState({
    url: '',
    name: '',
    check_interval: 300, // 5 minutes
    webhook_url: ''
  })
  const [showAddForm, setShowAddForm] = useState(false)

  const handleAddMonitor = () => {
    if (!validateUrl(newMonitor.url) || !newMonitor.name.trim()) {
      return
    }

    const monitor: WebsiteMonitorData = {
      id: crypto.randomUUID(),
      url: newMonitor.url,
      name: newMonitor.name,
      check_interval: newMonitor.check_interval,
      last_check: null,
      changes_detected: 0,
      webhook_url: newMonitor.webhook_url || null,
      active: true,
      created_at: new Date().toISOString()
    }

    setMonitors([...monitors, monitor])
    setNewMonitor({ url: '', name: '', check_interval: 300, webhook_url: '' })
    setShowAddForm(false)
  }

  const toggleMonitor = (id: string) => {
    setMonitors(monitors.map(monitor => 
      monitor.id === id 
        ? { ...monitor, active: !monitor.active }
        : monitor
    ))
  }

  const deleteMonitor = (id: string) => {
    setMonitors(monitors.filter(monitor => monitor.id !== id))
  }

  const getIntervalLabel = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`
    if (seconds < 3600) return `${seconds / 60}m`
    return `${seconds / 3600}h`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-indigo-100 rounded-xl">
            <Monitor className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Website Monitor</h2>
            <p className="text-gray-600">Track changes and get notified</p>
          </div>
        </div>
        
        <Button
          onClick={() => setShowAddForm(true)}
          disabled={showAddForm}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Monitor
        </Button>
      </div>

      {/* Add Monitor Form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">Add New Monitor</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Monitor Name"
                placeholder="e.g., Homepage Monitor"
                value={newMonitor.name}
                onChange={(e) => setNewMonitor({ ...newMonitor, name: e.target.value })}
              />
              <Input
                label="Website URL"
                placeholder="https://example.com"
                value={newMonitor.url}
                onChange={(e) => setNewMonitor({ ...newMonitor, url: e.target.value })}
                error={newMonitor.url && !validateUrl(newMonitor.url) ? 'Invalid URL' : undefined}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Check Interval
                </label>
                <select
                  value={newMonitor.check_interval}
                  onChange={(e) => setNewMonitor({ ...newMonitor, check_interval: parseInt(e.target.value) })}
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value={60}>1 minute</option>
                  <option value={300}>5 minutes</option>
                  <option value={900}>15 minutes</option>
                  <option value={1800}>30 minutes</option>
                  <option value={3600}>1 hour</option>
                  <option value={21600}>6 hours</option>
                  <option value={86400}>24 hours</option>
                </select>
              </div>
              <Input
                label="Webhook URL (optional)"
                placeholder="https://your-webhook.com/notify"
                value={newMonitor.webhook_url}
                onChange={(e) => setNewMonitor({ ...newMonitor, webhook_url: e.target.value })}
              />
            </div>

            <div className="flex space-x-3">
              <Button
                onClick={handleAddMonitor}
                disabled={!newMonitor.name.trim() || !validateUrl(newMonitor.url)}
              >
                Add Monitor
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowAddForm(false)}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Monitors List */}
      {monitors.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Monitor className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No monitors yet</h3>
            <p className="text-gray-500 mb-4">
              Start monitoring websites for changes and get instant notifications.
            </p>
            <Button onClick={() => setShowAddForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Monitor
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {monitors.map((monitor) => (
            <Card key={monitor.id} hover>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {monitor.name}
                      </h3>
                      <Badge variant={monitor.active ? 'success' : 'error'}>
                        {monitor.active ? 'Active' : 'Paused'}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{extractDomain(monitor.url)}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        Every {getIntervalLabel(monitor.check_interval)}
                      </span>
                      {monitor.webhook_url && (
                        <span className="flex items-center">
                          <Bell className="w-3 h-3 mr-1" />
                          Webhook
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleMonitor(monitor.id)}
                    >
                      {monitor.active ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteMonitor(monitor.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Changes Detected</span>
                    <Badge variant={monitor.changes_detected > 0 ? 'warning' : 'success'}>
                      {monitor.changes_detected}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Last Check</span>
                    <span className="text-gray-900">
                      {monitor.last_check ? formatDate(monitor.last_check) : 'Never'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Created</span>
                    <span className="text-gray-900">{formatDate(monitor.created_at)}</span>
                  </div>
                </div>

                {monitor.active && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center space-x-2 text-sm text-green-600">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      <span>Monitoring active</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Coming Soon Notice */}
      <Card>
        <CardContent className="p-6">
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bell className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Advanced Monitoring Features Coming Soon
            </h3>
            <p className="text-gray-600 mb-4">
              We're working on advanced features including real-time change detection, 
              email notifications, and detailed change history.
            </p>
            <Badge variant="info">In Development</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}