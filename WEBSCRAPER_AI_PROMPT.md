# WebScraper AI - Complete Application Prompt

Create a comprehensive web scraping application called "WebScraper AI" with the following exact specifications:

## 🎯 Application Overview
Build a modern, enterprise-grade web scraping platform with AI-powered content analysis, competitor research, and automation features. The app should have a professional dashboard interface with multiple modules for different scraping needs.

## 🏗️ Technical Stack & Setup
- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS with custom design system
- **Database**: Supabase (PostgreSQL)
- **Icons**: Lucide React
- **Charts**: Recharts
- **Notifications**: React Hot Toast
- **PDF Export**: jsPDF
- **Utilities**: clsx, tailwind-merge

## 📦 Required Dependencies
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@supabase/supabase-js": "^2.39.0",
    "lucide-react": "^0.263.1",
    "recharts": "^2.12.7",
    "react-hot-toast": "^2.4.1",
    "jspdf": "^2.5.1",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.15",
    "@types/react-dom": "^18.2.7",
    "@vitejs/plugin-react": "^4.0.3",
    "autoprefixer": "^10.4.14",
    "postcss": "^8.4.24",
    "tailwindcss": "^3.3.0",
    "typescript": "^5.0.2",
    "vite": "^4.4.5"
  }
}
```

## 🎨 Design System & UI Requirements

### Color Scheme & Theme
- Primary: Blue gradient (#3b82f6 to #1d4ed8)
- Success: Green (#10b981)
- Warning: Yellow (#f59e0b)
- Error: Red (#ef4444)
- Neutral: Gray scale
- Background: Light gray (#f9fafb)
- Cards: White with subtle shadows

### Design Principles
- Apple-level design aesthetics
- Glass morphism effects for cards
- Smooth animations and micro-interactions
- Responsive design (mobile-first)
- Dark mode support
- Consistent 8px spacing system
- Modern typography with proper hierarchy

### UI Components to Build
1. **Reusable Components**:
   - Button (multiple variants: primary, secondary, outline, ghost, destructive)
   - Input (with labels, errors, icons)
   - Card (with header, content, footer)
   - Badge (success, warning, error, info variants)
   - ProgressBar (with animations)

2. **Layout Components**:
   - Header (with logo, status indicators, dark mode toggle)
   - Navigation (sidebar with icons and descriptions)
   - Main content area

## 🗄️ Database Schema (Supabase)

### Required Tables
```sql
-- Main scraped pages table
CREATE TABLE scraped_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url text NOT NULL,
  title text NOT NULL,
  meta_description text,
  headings jsonb DEFAULT '[]'::jsonb,
  links jsonb DEFAULT '[]'::jsonb,
  images jsonb DEFAULT '[]'::jsonb,
  raw_content text DEFAULT '',
  ai_summary text,
  keywords text[] DEFAULT '{}',
  seo_score integer DEFAULT 0,
  sentiment_score numeric(3,2) DEFAULT 0.5,
  reading_time integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  analyzed_at timestamptz,
  user_session text NOT NULL,
  share_token text NOT NULL UNIQUE,
  status text DEFAULT 'processing' CHECK (status IN ('processing', 'completed', 'failed')),
  error_message text
);

-- Enable RLS and create policies
ALTER TABLE scraped_pages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow session-based access" ON scraped_pages
  FOR ALL TO public
  USING (true)
  WITH CHECK (true);

-- Create indexes
CREATE INDEX idx_scraped_pages_user_session ON scraped_pages(user_session);
CREATE INDEX idx_scraped_pages_created_at ON scraped_pages(created_at);
CREATE INDEX idx_scraped_pages_status ON scraped_pages(status);
```

## 🏛️ Application Architecture

### Folder Structure
```
src/
├── components/
│   ├── ui/                 # Reusable UI components
│   ├── layout/            # Header, Navigation
│   ├── dashboard/         # Dashboard components
│   ├── scraper/          # Single & Bulk scraper
│   ├── competitor/       # Competitor analysis
│   ├── monitor/          # Website monitoring
│   └── automation/       # API & automation
├── hooks/                # Custom React hooks
├── lib/                  # Utilities and configurations
└── main.tsx             # App entry point
```

### Core Modules to Implement

#### 1. Dashboard Module
- **Statistics Cards**: Total scraped, success rate, avg processing time, competitor analyses, active monitors
- **Performance Charts**: Line chart for scraping activity, bar chart for processing performance
- **Recent Activity**: List of recent scrapes with status indicators
- **Data Visualization**: Use Recharts for all charts

#### 2. Single Page Scraper
- **URL Input**: Validation and error handling
- **Progress Indicator**: Animated progress bar with status messages
- **Results Display**: Tabbed interface (Overview, Content, AI Analysis, SEO)
- **Export Options**: JSON, CSV, PDF export functionality
- **Content Analysis**: AI summary, sentiment analysis, keyword extraction, SEO scoring

#### 3. Bulk Crawler
- **Multiple URL Input**: Dynamic form with add/remove functionality
- **Batch Processing**: Progress tracking for multiple URLs
- **Results Grid**: Status indicators for each URL
- **Export Capabilities**: Bulk export in multiple formats

#### 4. Competitor Analysis
- **Competitor Setup**: Name analysis, multiple competitor URLs
- **Comparison Table**: Side-by-side competitor metrics
- **Strategic Insights**: Strengths, opportunities, recommendations
- **Market Position**: AI-generated market analysis
- **Export Reports**: PDF and JSON export

#### 5. Website Monitor
- **Monitor Setup**: URL, name, check interval, webhook configuration
- **Monitor Management**: Start/stop, delete monitors
- **Change Detection**: Track and display changes
- **Notification System**: Webhook integration for alerts

#### 6. Automation & API
- **API Key Management**: Generate and display API keys
- **Endpoint Documentation**: Interactive API documentation
- **Code Examples**: JavaScript, Python, cURL examples
- **Usage Statistics**: API usage metrics and limits

## 🔧 Technical Implementation Details

### State Management
- Use React hooks (useState, useEffect, useContext)
- Custom hooks for data fetching and business logic
- Local storage for user sessions and preferences

### Data Fetching Strategy
- Supabase client for database operations
- Edge Functions for web scraping (with fallbacks)
- Error boundaries for graceful error handling
- Loading states and progress indicators

### Scraping Implementation
```typescript
// Edge Functions approach with fallbacks
const scrapeSingle = async (url: string) => {
  try {
    // Try Supabase Edge Function first
    const response = await fetch(`${SUPABASE_URL}/functions/v1/scrape-single`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url, options: { include_ai_analysis: true } })
    });
    
    if (!response.ok) throw new Error('Edge Function failed');
    return await response.json();
  } catch (error) {
    // Fallback to basic scraping or mock data
    return createFallbackData(url);
  }
};
```

### Export Functionality
- **JSON Export**: Complete data structure
- **CSV Export**: Tabular format for spreadsheet analysis
- **PDF Export**: Professional reports with charts and summaries
- **Bulk Export**: Handle multiple records efficiently

### Error Handling
- Comprehensive error boundaries
- User-friendly error messages
- Graceful degradation for missing features
- Retry mechanisms for failed operations

## 🎯 Key Features to Implement

### Core Functionality
1. **Web Scraping**: Extract title, meta description, headings, links, images, content
2. **AI Analysis**: Content summarization, sentiment analysis, keyword extraction
3. **SEO Analysis**: SEO scoring, meta tag analysis, content optimization suggestions
4. **Data Storage**: Persistent storage with user sessions
5. **Export Options**: Multiple format support with professional formatting

### Advanced Features
1. **Competitor Analysis**: Multi-site comparison with strategic insights
2. **Website Monitoring**: Change detection with notification system
3. **Bulk Processing**: Concurrent scraping with progress tracking
4. **API Integration**: RESTful API with authentication
5. **Dark Mode**: Complete theme switching capability

### User Experience
1. **Responsive Design**: Mobile-first approach with breakpoints
2. **Loading States**: Skeleton screens and progress indicators
3. **Error Handling**: User-friendly error messages and recovery options
4. **Data Visualization**: Interactive charts and graphs
5. **Export Capabilities**: Professional report generation

## 🚀 Deployment Configuration

### Build Configuration
```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'terser'
  }
})
```

### Environment Variables
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 📋 Implementation Checklist

### Phase 1: Foundation
- [ ] Project setup with Vite + React + TypeScript
- [ ] Tailwind CSS configuration with custom design system
- [ ] Supabase integration and database schema
- [ ] Basic UI components (Button, Input, Card, Badge)
- [ ] Layout components (Header, Navigation)

### Phase 2: Core Features
- [ ] Dashboard with statistics and charts
- [ ] Single page scraper with full analysis
- [ ] Bulk crawler with batch processing
- [ ] Export functionality (JSON, CSV, PDF)
- [ ] Error handling and loading states

### Phase 3: Advanced Features
- [ ] Competitor analysis module
- [ ] Website monitoring system
- [ ] API documentation and automation
- [ ] Dark mode implementation
- [ ] Mobile responsiveness

### Phase 4: Polish & Deploy
- [ ] Performance optimization
- [ ] Accessibility improvements
- [ ] Cross-browser testing
- [ ] Production deployment to Netlify

## 🎨 Specific Styling Requirements

### Animations
- Smooth transitions (200-300ms)
- Hover effects on interactive elements
- Loading spinners and progress bars
- Micro-interactions for better UX

### Typography
- Font weights: 400 (normal), 500 (medium), 600 (semibold), 700 (bold)
- Font sizes: xs, sm, base, lg, xl, 2xl, 4xl
- Line heights: 120% for headings, 150% for body text
- Letter spacing: Tight for headings, normal for body

### Spacing & Layout
- 8px base spacing unit
- Consistent margins and padding
- Grid layouts for responsive design
- Flexbox for component alignment

## 🔒 Security & Best Practices

### Data Security
- Row Level Security (RLS) on all tables
- User session-based access control
- Input validation and sanitization
- Secure API key management

### Performance
- Code splitting and lazy loading
- Image optimization
- Efficient database queries
- Caching strategies

### Accessibility
- ARIA labels and roles
- Keyboard navigation support
- Screen reader compatibility
- Color contrast compliance

## 📱 Responsive Design Breakpoints
- Mobile: 320px - 768px
- Tablet: 768px - 1024px
- Desktop: 1024px+
- Large Desktop: 1440px+

## 🎯 Success Criteria
The application should be:
1. **Fully Functional**: All modules working without errors
2. **Professional Looking**: Apple-level design quality
3. **Responsive**: Works perfectly on all device sizes
4. **Fast**: Quick loading and smooth interactions
5. **Accessible**: WCAG 2.1 AA compliant
6. **Deployable**: Ready for production deployment

---

**Important Notes:**
- Use TypeScript strictly with proper type definitions
- Implement proper error boundaries and fallback UI
- Ensure all components are reusable and well-documented
- Follow React best practices and hooks patterns
- Make the application production-ready from the start
- Include comprehensive error handling for all edge cases
- Implement proper loading states for all async operations

This prompt should create a complete, professional web scraping application that requires no additional troubleshooting or fixes.