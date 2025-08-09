import { useState } from 'react'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'

export interface WebhookConfig {
  id: string
  name: string
  url: string
  events: string[]
  active: boolean
  secret?: string
  created_at: string
}

export const useWebhooks = () => {
  const [webhooks, setWebhooks] = useState<WebhookConfig[]>([])
  const [loading, setLoading] = useState(false)

  const getUserSession = () => localStorage.getItem('webscraper_session') || ''

  const createWebhook = async (config: Omit<WebhookConfig, 'id' | 'created_at'>) => {
    try {
      const webhook: WebhookConfig = {
        ...config,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString()
      }
      
      setWebhooks(prev => [...prev, webhook])
      toast.success('Webhook created successfully!')
      return webhook
    } catch (error) {
      toast.error('Failed to create webhook')
      throw error
    }
  }

  const triggerWebhook = async (webhookUrl: string, data: any, secret?: string) => {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'User-Agent': 'WebScraper-AI/1.0'
      }

      if (secret) {
        // Add signature for security (similar to GitHub webhooks)
        const signature = await generateSignature(JSON.stringify(data), secret)
        headers['X-Webhook-Signature'] = signature
      }

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          event: data.event,
          timestamp: new Date().toISOString(),
          data: data.payload
        })
      })

      if (!response.ok) {
        throw new Error(`Webhook failed: ${response.status}`)
      }

      return { success: true, status: response.status }
    } catch (error) {
      console.error('Webhook trigger failed:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }

  const generateSignature = async (payload: string, secret: string) => {
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )
    const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(payload))
    return 'sha256=' + Array.from(new Uint8Array(signature))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
  }

  return {
    webhooks,
    loading,
    createWebhook,
    triggerWebhook
  }
}