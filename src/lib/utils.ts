import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date | null | undefined) {
  if (!date) return ''
  
  try {
    const dateObj = new Date(date)
    if (isNaN(dateObj.getTime())) return ''
    
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(dateObj)
  } catch {
    return ''
  }
}

export function formatDuration(ms: number) {
  if (ms < 1000) return `${ms}ms`
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`
  return `${(ms / 60000).toFixed(1)}m`
}

export function truncateText(text: string, maxLength: number) {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

export function validateUrl(url: string): boolean {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

export function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace('www.', '')
  } catch {
    return url
  }
}

export function generateSessionId(): string {
  return crypto.randomUUID()
}

export function getSentimentColor(score: number | null): string {
  if (!score) return 'text-gray-500 bg-gray-100'
  if (score > 0.6) return 'text-green-600 bg-green-100'
  if (score < 0.4) return 'text-red-600 bg-red-100'
  return 'text-yellow-600 bg-yellow-100'
}

export function getSentimentLabel(score: number | null): string {
  if (!score) return 'Neutral'
  if (score > 0.6) return 'Positive'
  if (score < 0.4) return 'Negative'
  return 'Neutral'
}

export function getContentTypeIcon(type: string | null): string {
  switch (type) {
    case 'article': return '📄'
    case 'product': return '🛍️'
    case 'landing-page': return '🎯'
    case 'blog': return '📝'
    case 'news': return '📰'
    default: return '🌐'
  }
}

export function calculateReadingTime(content: string): number {
  const wordsPerMinute = 200
  const words = content.trim().split(/\s+/).length
  return Math.ceil(words / wordsPerMinute)
}