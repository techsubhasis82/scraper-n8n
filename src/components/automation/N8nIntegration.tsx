import { useState } from 'react'
import { Workflow, Plus, Trash2, Copy, Check, ExternalLink, Zap, Code, Settings } from 'lucide-react'
import { Card, CardHeader, CardContent } from '../ui/Card'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Badge } from '../ui/Badge'
import { useWebhooks } from '../../hooks/useWebhooks'
import toast from 'react-hot-toast'

export function N8nIntegration() {
  const [webhookName, setWebhookName] = useState('')
  const [webhookUrl, setWebhookUrl] = useState('')
  const [webhookSecret, setWebhookSecret] = useState('')
  const [selectedEvents, setSelectedEvents] = useState<string[]>(['scrape.completed'])
  const [showAddForm, setShowAddForm] = useState(false)
  const [copiedText, setCopiedText] = useState('')

  const { webhooks, createWebhook } = useWebhooks()

  const availableEvents = [
    { id: 'scrape.completed', name: 'Scrape Completed', description: 'Triggered when a single page scrape completes' },
    { id: 'scrape.failed', name: 'Scrape Failed', description: 'Triggered when a scrape fails' },
    { id: 'bulk.completed', name: 'Bulk Scrape Completed', description: 'Triggered when bulk scraping completes' },
    { id: 'competitor.analyzed', name: 'Competitor Analysis Done', description: 'Triggered when competitor analysis completes' }
  ]

  const handleCreateWebhook = async () => {
    if (!webhookName.trim() || !webhookUrl.trim()) {
      toast.error('Please fill in webhook name and URL')
      return
    }

    try {
      await createWebhook({
        name: webhookName,
        url: webhookUrl,
        events: selectedEvents,
        active: true,
        secret: webhookSecret || undefined
      })
      
      setWebhookName('')
      setWebhookUrl('')
      setWebhookSecret('')
      setSelectedEvents(['scrape.completed'])
      setShowAddForm(false)
    } catch (error) {
      console.error('Failed to create webhook:', error)
    }
  }

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedText(type)
      setTimeout(() => setCopiedText(''), 2000)
      toast.success('Copied to clipboard!')
    } catch (err) {
      toast.error('Failed to copy')
    }
  }

  const apiEndpoints = [
    {
      method: 'POST',
      endpoint: '/api/scrape',
      description: 'Trigger single page scrape',
      example: {
        url: 'https://example.com',
        webhook_url: 'https://your-n8n-instance.com/webhook/scrape-result'
      }
    },
    {
      method: 'POST',
      endpoint: '/api/bulk-scrape',
      description: 'Trigger bulk scraping',
      example: {
        urls: ['https://example1.com', 'https://example2.com'],
        webhook_url: 'https://your-n8n-instance.com/webhook/bulk-result'
      }
    },
    {
      method: 'GET',
      endpoint: '/api/results/{id}',
      description: 'Get scraping results by ID',
      example: {
        response: {
          id: 'uuid',
          url: 'https://example.com',
          title: 'Page Title',
          status: 'completed'
        }
      }
    }
  ]

  const n8nWorkflowExample = `{
  "name": "WebScraper AI Integration",
  "nodes": [
    {
      "parameters": {
        "httpMethod": "POST",
        "path": "scrape-trigger",
        "responseMode": "responseNode"
      },
      "id": "webhook-trigger",
      "name": "Webhook Trigger",
      "type": "n8n-nodes-base.webhook",
      "position": [240, 300]
    },
    {
      "parameters": {
        "url": "https://your-webscraper-ai.com/api/scrape",
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {
              "name": "url",
              "value": "={{ $json.url }}"
            },
            {
              "name": "webhook_url",
              "value": "https://your-n8n.com/webhook/result"
            }
          ]
        }
      },
      "id": "scrape-request",
      "name": "Trigger Scrape",
      "type": "n8n-nodes-base.httpRequest",
      "position": [460, 300]
    },
    {
      "parameters": {
        "conditions": {
          "string": [
            {
              "value1": "={{ $json.status }}",
              "value2": "completed"
            }
          ]
        }
      },
      "id": "check-status",
      "name": "Check Status",
      "type": "n8n-nodes-base.if",
      "position": [680, 300]
    }
  ],
  "connections": {
    "Webhook Trigger": {
      "main": [
        [
          {
            "node": "Trigger Scrape",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Trigger Scrape": {
      "main": [
        [
          {
            "node": "Check Status",
            "type": "main",
            "index": 0
          }
        ]
      ]
    }
  }
}`

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="p-3 bg-purple-100 rounded-xl">
          <Workflow className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">n8n Integration</h2>
          <p className="text-gray-600">Connect WebScraper AI with n8n workflows</p>
        </div>
      </div>

      {/* Quick Setup Guide */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Zap className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-gray-900">Quick Setup Guide</h3>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-purple-600 font-bold">1</span>
                </div>
                <h4 className="font-semibold text-gray-900 mb-1">Create Webhook</h4>
                <p className="text-sm text-gray-600">Set up a webhook in n8n to receive scraping results</p>
              </div>
              
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-blue-600 font-bold">2</span>
                </div>
                <h4 className="font-semibold text-gray-900 mb-1">Configure API</h4>
                <p className="text-sm text-gray-600">Use our API endpoints to trigger scraping from n8n</p>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-green-600 font-bold">3</span>
                </div>
                <h4 className="font-semibold text-gray-900 mb-1">Automate</h4>
                <p className="text-sm text-gray-600">Build powerful workflows with scraped data</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Webhook Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Webhook Configuration</h3>
            <Button onClick={() => setShowAddForm(true)} disabled={showAddForm}>
              <Plus className="w-4 h-4 mr-2" />
              Add Webhook
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {showAddForm && (
            <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
              <h4 className="font-semibold text-gray-900 mb-4">Create New Webhook</h4>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Webhook Name"
                    placeholder="e.g., n8n Scrape Results"
                    value={webhookName}
                    onChange={(e) => setWebhookName(e.target.value)}
                  />
                  <Input
                    label="Webhook URL"
                    placeholder="https://your-n8n.com/webhook/scrape-result"
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                  />
                </div>
                
                <Input
                  label="Secret (Optional)"
                  placeholder="Webhook secret for signature verification"
                  value={webhookSecret}
                  onChange={(e) => setWebhookSecret(e.target.value)}
                />
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Events to Subscribe
                  </label>
                  <div className="space-y-2">
                    {availableEvents.map(event => (
                      <label key={event.id} className="flex items-start">
                        <input
                          type="checkbox"
                          checked={selectedEvents.includes(event.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedEvents([...selectedEvents, event.id])
                            } else {
                              setSelectedEvents(selectedEvents.filter(id => id !== event.id))
                            }
                          }}
                          className="rounded border-gray-300 text-purple-600 focus:ring-purple-500 mt-1"
                        />
                        <div className="ml-2">
                          <span className="text-sm font-medium text-gray-900">{event.name}</span>
                          <p className="text-xs text-gray-500">{event.description}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
                
                <div className="flex space-x-3">
                  <Button onClick={handleCreateWebhook}>
                    Create Webhook
                  </Button>
                  <Button variant="outline" onClick={() => setShowAddForm(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}

          {webhooks.length === 0 ? (
            <div className="text-center py-8">
              <Settings className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">No webhooks configured</h4>
              <p className="text-gray-500">Create your first webhook to start receiving scraping results in n8n.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {webhooks.map(webhook => (
                <div key={webhook.id} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-gray-900">{webhook.name}</h4>
                    <div className="flex items-center space-x-2">
                      <Badge variant={webhook.active ? 'success' : 'error'}>
                        {webhook.active ? 'Active' : 'Inactive'}
                      </Badge>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{webhook.url}</p>
                  <div className="flex flex-wrap gap-1">
                    {webhook.events.map(event => (
                      <Badge key={event} variant="info" size="sm">
                        {event}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* API Endpoints */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Code className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">API Endpoints for n8n</h3>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {apiEndpoints.map((endpoint, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <Badge variant={endpoint.method === 'GET' ? 'info' : 'success'}>
                    {endpoint.method}
                  </Badge>
                  <code className="text-sm font-mono text-gray-800">
                    {endpoint.endpoint}
                  </code>
                </div>
                <p className="text-gray-600 mb-3">{endpoint.description}</p>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Example</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(JSON.stringify(endpoint.example, null, 2), `endpoint-${index}`)}
                    >
                      {copiedText === `endpoint-${index}` ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                  <pre className="text-xs text-gray-700 overflow-x-auto">
                    {JSON.stringify(endpoint.example, null, 2)}
                  </pre>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* n8n Workflow Example */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Workflow className="w-5 h-5 text-purple-600" />
              <h3 className="text-lg font-semibold text-gray-900">Sample n8n Workflow</h3>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyToClipboard(n8nWorkflowExample, 'workflow')}
            >
              {copiedText === 'workflow' ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
              Copy Workflow
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-gray-600">
              Import this workflow into n8n to get started with WebScraper AI integration:
            </p>
            <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
              <pre className="text-xs text-gray-700">
                {n8nWorkflowExample}
              </pre>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <ExternalLink className="w-4 h-4" />
              <span>Import this JSON into your n8n instance to create the workflow</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Integration Benefits */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-gray-900">Integration Benefits</h3>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900">Automation Capabilities</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-green-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                  Schedule regular scraping of competitor websites
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-green-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                  Trigger scraping based on external events
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-green-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                  Process scraped data with other n8n nodes
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-green-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                  Send results to databases, spreadsheets, or APIs
                </li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900">Use Cases</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                  Daily competitor price monitoring
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                  Content change detection and alerts
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                  Lead generation from business directories
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-blue-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                  SEO monitoring and reporting
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}