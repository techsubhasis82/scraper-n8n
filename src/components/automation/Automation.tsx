import { useState } from 'react'
import { Zap, Code, Webhook, Key, Copy, Check, Workflow } from 'lucide-react'
import { Card, CardHeader, CardContent } from '../ui/Card'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { N8nIntegration } from './N8nIntegration'
import toast from 'react-hot-toast'

export function Automation() {
  const [apiKey] = useState('wsa_' + crypto.randomUUID().replace(/-/g, '').substring(0, 32))
  const [copiedKey, setCopiedKey] = useState(false)
  const [copiedCode, setCopiedCode] = useState('')
  const [activeTab, setActiveTab] = useState<'api' | 'n8n'>('api')

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      if (type === 'key') {
        setCopiedKey(true)
        setTimeout(() => setCopiedKey(false), 2000)
      } else {
        setCopiedCode(type)
        setTimeout(() => setCopiedCode(''), 2000)
      }
      toast.success('Copied to clipboard!')
    } catch (err) {
      toast.error('Failed to copy')
    }
  }

  const apiEndpoints = [
    {
      method: 'POST',
      endpoint: '/api/scrape/single',
      description: 'Scrape a single webpage',
      example: {
        url: 'https://example.com',
        options: {
          include_ai_analysis: true,
          include_seo_analysis: true
        }
      }
    },
    {
      method: 'POST',
      endpoint: '/api/scrape/bulk',
      description: 'Scrape multiple webpages',
      example: {
        urls: ['https://example1.com', 'https://example2.com'],
        options: {
          include_ai_analysis: true,
          max_concurrent: 5
        }
      }
    },
    {
      method: 'POST',
      endpoint: '/api/competitor/analyze',
      description: 'Perform competitor analysis',
      example: {
        name: 'Q1 2024 Analysis',
        urls: ['https://competitor1.com', 'https://competitor2.com']
      }
    },
    {
      method: 'GET',
      endpoint: '/api/data/scraped',
      description: 'Get scraped data',
      example: {
        limit: 50,
        offset: 0,
        filter: 'success=true'
      }
    }
  ]

  const codeExamples = {
    javascript: `// JavaScript/Node.js Example
const response = await fetch('https://api.webscraper-ai.com/api/scrape/single', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ${apiKey}',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    url: 'https://example.com',
    options: {
      include_ai_analysis: true,
      include_seo_analysis: true
    }
  })
});

const data = await response.json();
console.log(data);`,

    python: `# Python Example
import requests

url = "https://api.webscraper-ai.com/api/scrape/single"
headers = {
    "Authorization": "Bearer ${apiKey}",
    "Content-Type": "application/json"
}
data = {
    "url": "https://example.com",
    "options": {
        "include_ai_analysis": True,
        "include_seo_analysis": True
    }
}

response = requests.post(url, headers=headers, json=data)
result = response.json()
print(result)`,

    curl: `# cURL Example
curl -X POST "https://api.webscraper-ai.com/api/scrape/single" \\
  -H "Authorization: Bearer ${apiKey}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "https://example.com",
    "options": {
      "include_ai_analysis": true,
      "include_seo_analysis": true
    }
  }'`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="p-3 bg-yellow-100 rounded-xl">
          <Zap className="w-6 h-6 text-yellow-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Automation & API</h2>
          <p className="text-gray-600">Integrate WebScraper AI into your applications</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('api')}
            className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'api'
                ? 'border-yellow-500 text-yellow-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Code className="w-4 h-4" />
            <span>REST API</span>
          </button>
          <button
            onClick={() => setActiveTab('n8n')}
            className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'n8n'
                ? 'border-yellow-500 text-yellow-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Workflow className="w-4 h-4" />
            <span>n8n Integration</span>
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'n8n' ? (
        <N8nIntegration />
      ) : (
        <div className="space-y-6">
      {/* API Key Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Key className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">API Key</h3>
            <Badge variant="success">Active</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your API Key
            </label>
            <div className="flex items-center space-x-3">
              <div className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 font-mono text-sm">
                {apiKey}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(apiKey, 'key')}
              >
                {copiedKey ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Keep your API key secure. Don't share it publicly or commit it to version control.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">1,000</div>
              <div className="text-sm text-gray-600">Requests/month</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">99.9%</div>
              <div className="text-sm text-gray-600">Uptime</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">24/7</div>
              <div className="text-sm text-gray-600">Support</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* API Endpoints */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Webhook className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">API Endpoints</h3>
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
                    <span className="text-sm font-medium text-gray-700">Example Request</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(JSON.stringify(endpoint.example, null, 2), `endpoint-${index}`)}
                    >
                      {copiedCode === `endpoint-${index}` ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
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

      {/* Code Examples */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Code className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">Code Examples</h3>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {Object.entries(codeExamples).map(([language, code]) => (
              <div key={language} className="border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50">
                  <div className="flex items-center space-x-2">
                    <Badge variant="info">{language.toUpperCase()}</Badge>
                    <span className="text-sm font-medium text-gray-700">
                      {language === 'javascript' ? 'JavaScript/Node.js' : 
                       language === 'python' ? 'Python' : 'cURL'}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(code, language)}
                  >
                    {copiedCode === language ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
                <div className="p-4">
                  <pre className="text-sm text-gray-800 overflow-x-auto">
                    <code>{code}</code>
                  </pre>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Webhooks */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-gray-900">Webhooks</h3>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Webhook className="w-8 h-8 text-gray-400" />
            </div>
            <h4 className="text-lg font-medium text-gray-900 mb-2">Webhooks Coming Soon</h4>
            <p className="text-gray-500 mb-4">
              Get real-time notifications when scraping jobs complete, monitors detect changes, 
              or competitor analyses finish.
            </p>
            <Badge variant="info">In Development</Badge>
          </div>
        </CardContent>
      </Card>
        </div>
      )}
    </div>
  )
}