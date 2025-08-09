import { useState } from 'react'
import jsPDF from 'jspdf'
import type { ScrapedPage, CompetitorAnalysis } from '../lib/types'
import { formatDate } from '../lib/utils'
import toast from 'react-hot-toast'

export const useExport = () => {
  const [exporting, setExporting] = useState(false)

  const exportToJSON = (data: any[], filename: string) => {
    try {
      const jsonString = JSON.stringify(data, null, 2)
      const blob = new Blob([jsonString], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      
      const link = document.createElement('a')
      link.href = url
      link.download = `${filename}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      toast.success('JSON export completed!')
    } catch (error) {
      toast.error('Failed to export JSON')
      console.error('JSON export error:', error)
    }
  }

  const exportToCSV = (data: ScrapedPage[], filename: string) => {
    try {
      const headers = [
        'URL',
        'Title',
        'Description',
        'AI Summary',
        'Keywords',
        'Sentiment Score',
        'SEO Score',
        'Content Type',
        'Reading Time',
        'Processing Time',
        'Status',
        'Scraped At'
      ]

      const csvContent = [
        headers.join(','),
        ...data.map(page => [
          `"${page.url}"`,
          `"${page.title || ''}"`,
          `"${page.meta_description || ''}"`,
          `"${page.ai_summary || ''}"`,
          `"${page.keywords.join('; ')}"`,
          page.sentiment_score || '',
          page.seo_score || '',
          `"${page.content_type || ''}"`,
          page.reading_time || '',
          page.processing_time || '',
          page.status || '',
          `"${formatDate(page.created_at)}"`
        ].join(','))
      ].join('\n')

      const blob = new Blob([csvContent], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      
      const link = document.createElement('a')
      link.href = url
      link.download = `${filename}.csv`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      toast.success('CSV export completed!')
    } catch (error) {
      toast.error('Failed to export CSV')
      console.error('CSV export error:', error)
    }
  }

  const exportToPDF = async (data: ScrapedPage[], filename: string) => {
    setExporting(true)
    try {
      const pdf = new jsPDF()
      const pageHeight = pdf.internal.pageSize.height
      let yPosition = 20

      // Title
      pdf.setFontSize(20)
      pdf.text('WebScraper AI Report', 20, yPosition)
      yPosition += 20

      // Summary
      pdf.setFontSize(12)
      pdf.text(`Generated: ${formatDate(new Date())}`, 20, yPosition)
      yPosition += 10
      pdf.text(`Total Pages: ${data.length}`, 20, yPosition)
      yPosition += 20

      // Data
      data.forEach((page, index) => {
        if (yPosition > pageHeight - 60) {
          pdf.addPage()
          yPosition = 20
        }

        pdf.setFontSize(14)
        pdf.text(`${index + 1}. ${page.title || 'Untitled'}`, 20, yPosition)
        yPosition += 10

        pdf.setFontSize(10)
        pdf.text(`URL: ${page.url}`, 25, yPosition)
        yPosition += 8

        if (page.ai_summary) {
          const summaryLines = pdf.splitTextToSize(page.ai_summary, 160)
          pdf.text('Summary:', 25, yPosition)
          yPosition += 6
          pdf.text(summaryLines, 25, yPosition)
          yPosition += summaryLines.length * 4 + 5
        }

        if (page.keywords.length > 0) {
          pdf.text(`Keywords: ${page.keywords.join(', ')}`, 25, yPosition)
          yPosition += 8
        }

        pdf.text(`SEO Score: ${page.seo_score || 'N/A'} | Sentiment: ${page.sentiment_score || 'N/A'}`, 25, yPosition)
        yPosition += 15
      })

      pdf.save(`${filename}.pdf`)
      toast.success('PDF export completed!')
    } catch (error) {
      toast.error('Failed to export PDF')
      console.error('PDF export error:', error)
    } finally {
      setExporting(false)
    }
  }

  const exportCompetitorAnalysis = (analysis: CompetitorAnalysis, format: 'json' | 'pdf') => {
    const filename = `competitor-analysis-${analysis.name.toLowerCase().replace(/\s+/g, '-')}`
    
    if (format === 'json') {
      exportToJSON([analysis], filename)
    } else if (format === 'pdf') {
      // Create a simplified PDF for competitor analysis
      const pdf = new jsPDF()
      let yPosition = 20

      pdf.setFontSize(20)
      pdf.text('Competitor Analysis Report', 20, yPosition)
      yPosition += 20

      pdf.setFontSize(14)
      pdf.text(`Analysis: ${analysis.name}`, 20, yPosition)
      yPosition += 15

      pdf.setFontSize(12)
      pdf.text('Market Position:', 20, yPosition)
      yPosition += 8
      const positionLines = pdf.splitTextToSize(analysis.insights.market_position, 160)
      pdf.text(positionLines, 25, yPosition)
      yPosition += positionLines.length * 5 + 10

      pdf.text('Strengths:', 20, yPosition)
      yPosition += 8
      analysis.insights.strengths.forEach(strength => {
        pdf.text(`• ${strength}`, 25, yPosition)
        yPosition += 6
      })
      yPosition += 10

      pdf.text('Opportunities:', 20, yPosition)
      yPosition += 8
      analysis.insights.opportunities.forEach(opportunity => {
        pdf.text(`• ${opportunity}`, 25, yPosition)
        yPosition += 6
      })

      pdf.save(`${filename}.pdf`)
      toast.success('Competitor analysis PDF exported!')
    }
  }

  return {
    exportToJSON,
    exportToCSV,
    exportToPDF,
    exportCompetitorAnalysis,
    exporting
  }
}