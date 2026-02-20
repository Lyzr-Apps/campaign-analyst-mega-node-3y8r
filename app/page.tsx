'use client'

import React, { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import {
  FiBarChart2,
  FiClock,
  FiSettings,
  FiSend,
  FiTrendingUp,
  FiTrendingDown,
  FiAlertTriangle,
  FiCheckCircle,
  FiArrowLeft,
  FiFileText,
  FiTarget,
  FiActivity,
  FiZap,
  FiChevronRight,
  FiLoader,
  FiInfo,
  FiUser,
  FiCalendar,
  FiHash,
  FiStar,
  FiArrowUp,
  FiArrowDown,
  FiMinus,
} from 'react-icons/fi'

// ===================== TYPES =====================

interface MetricSummaryItem {
  metric_name: string
  value: string | number
  change: string
  rating: string
}

interface CampaignDetail {
  campaign_name: string
  performance_rating: string
  key_metrics: Record<string, any> | string
  highlights: string[] | string
}

interface TrendItem {
  trend: string
  direction: string
  description: string
}

interface AnomalyItem {
  campaign: string
  issue: string
  severity: string
}

interface RecommendationItem {
  title: string
  description: string
  priority: string
  expected_impact: string
}

interface ReportData {
  executive_summary?: string
  metric_summary?: MetricSummaryItem[]
  campaign_details?: CampaignDetail[]
  trend_analysis?: TrendItem[]
  anomalies?: AnomalyItem[]
  recommendations?: RecommendationItem[]
  data_notes?: string
}

interface TeamsDeliveryData {
  formatted_report?: string
  delivery_status?: string
  channel_name?: string
  team_name?: string
  delivered_at?: string
  message_preview?: string
}

interface HistoryItem {
  id: number
  campaigns: string
  date: string
  status: string
  data: ReportData
}

// ===================== SAMPLE DATA =====================

const SAMPLE_REPORT: ReportData = {
  executive_summary: "## Campaign Performance Overview\n\nOverall campaign performance showed **strong improvement** this quarter with a 15% increase in ROAS and 22% reduction in CPA across all active campaigns. The **Summer Sale 2024** campaign was the top performer, exceeding targets by 40%. Two campaigns require immediate attention due to declining CTR trends.\n\n### Key Highlights\n- Total ad spend: $245,000 across 5 campaigns\n- Average ROAS: 4.2x (target: 3.5x)\n- Conversion volume increased 28% MoM",
  metric_summary: [
    { metric_name: 'Click-Through Rate', value: '3.8%', change: '+0.6% vs last period', rating: 'excellent' },
    { metric_name: 'Return on Ad Spend', value: '4.2x', change: '+15% vs target', rating: 'excellent' },
    { metric_name: 'Cost Per Acquisition', value: '$12.40', change: '-22% vs last quarter', rating: 'good' },
    { metric_name: 'Conversions', value: '8,450', change: '+28% MoM', rating: 'excellent' },
    { metric_name: 'Total Spend', value: '$245,000', change: '+5% vs budget', rating: 'good' },
    { metric_name: 'Impression Share', value: '72%', change: '-3% vs last period', rating: 'average' },
  ],
  campaign_details: [
    {
      campaign_name: 'Summer Sale 2024',
      performance_rating: 'excellent',
      key_metrics: { ctr: '4.5%', roas: '5.1x', cpa: '$9.20', conversions: 3200 },
      highlights: ['Exceeded ROAS target by 40%', 'Lowest CPA across all campaigns', 'Strong mobile performance'],
    },
    {
      campaign_name: 'Brand Awareness Q3',
      performance_rating: 'good',
      key_metrics: { ctr: '2.8%', roas: '3.8x', cpa: '$14.50', conversions: 2100 },
      highlights: ['Consistent performance throughout', '15% increase in brand search volume'],
    },
    {
      campaign_name: 'Product Launch - Widget Pro',
      performance_rating: 'average',
      key_metrics: { ctr: '2.1%', roas: '2.9x', cpa: '$18.00', conversions: 1800 },
      highlights: ['Below target ROAS', 'High initial engagement that declined', 'Needs creative refresh'],
    },
  ],
  trend_analysis: [
    { trend: 'Mobile Conversion Rate', direction: 'up', description: 'Mobile conversions increased 35% this quarter driven by improved landing page speed and mobile-optimized ad creatives.' },
    { trend: 'Desktop CPC', direction: 'up', description: 'Cost per click on desktop increased 12% due to increased competition in key segments.' },
    { trend: 'Email Campaign Engagement', direction: 'down', description: 'Email open rates declined 8% possibly due to seasonal patterns and increased inbox competition.' },
    { trend: 'Social Media ROAS', direction: 'up', description: 'Social channels delivered 25% higher ROAS compared to last quarter with video content driving most gains.' },
  ],
  anomalies: [
    { campaign: 'Product Launch - Widget Pro', issue: 'CTR dropped 40% in week 3 without corresponding changes to ad creative or targeting', severity: 'High' },
    { campaign: 'Brand Awareness Q3', issue: 'Unusual spike in impression share on July 15 without budget changes', severity: 'Medium' },
    { campaign: 'Summer Sale 2024', issue: 'CPA variance of 50% between Tuesday and Saturday traffic', severity: 'Low' },
  ],
  recommendations: [
    { title: 'Refresh Widget Pro Creatives', description: 'Update ad creatives and test new messaging angles for the Product Launch campaign to address the CTR decline.', priority: 'High', expected_impact: 'Potential 20-30% CTR improvement and $15K additional revenue' },
    { title: 'Increase Mobile Budget Allocation', description: 'Shift 15% of desktop budget to mobile channels given the strong mobile conversion trend.', priority: 'High', expected_impact: 'Estimated 12% overall ROAS improvement' },
    { title: 'Implement Day-parting for Summer Sale', description: 'Reduce bids on low-performing weekend slots and increase during peak weekday hours.', priority: 'Medium', expected_impact: 'CPA reduction of approximately 10-15%' },
    { title: 'A/B Test Email Subject Lines', description: 'Run systematic subject line tests to address declining email engagement rates.', priority: 'Medium', expected_impact: 'Target 5-8% improvement in open rates' },
  ],
  data_notes: 'Data sourced from Google Ads, Meta Ads Manager, and internal CRM. Conversion attribution uses 30-day click, 1-day view model. Some data points may have 24-48 hour reporting lag.',
}

const SAMPLE_HISTORY: HistoryItem[] = [
  { id: 1, campaigns: 'Summer Sale 2024, Brand Awareness Q3', date: '2024-09-15', status: 'Delivered', data: SAMPLE_REPORT },
  { id: 2, campaigns: 'Product Launch - Widget Pro', date: '2024-09-10', status: 'Draft', data: SAMPLE_REPORT },
  { id: 3, campaigns: 'Q2 Retargeting, Email Drip', date: '2024-08-28', status: 'Delivered', data: SAMPLE_REPORT },
]

// ===================== CONSTANTS =====================

const REPORT_AGENT_ID = '69981ff43b428c945f96fddc'
const TEAMS_AGENT_ID = '69982011849501fb4267fbd8'

const KPI_OPTIONS = ['CTR', 'ROAS', 'CPA', 'Conversions', 'Spend']

const AGENTS = [
  { id: REPORT_AGENT_ID, name: 'Campaign Report Coordinator', purpose: 'Orchestrates data aggregation and trend analysis to produce comprehensive campaign reports' },
  { id: TEAMS_AGENT_ID, name: 'Teams Delivery Agent', purpose: 'Formats and delivers reports to Microsoft Teams channels' },
]

// ===================== ERROR BOUNDARY =====================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ===================== HELPER FUNCTIONS =====================

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm leading-relaxed">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function getRatingColor(rating: string): string {
  const r = (rating ?? '').toLowerCase()
  if (r === 'excellent') return 'bg-emerald-100 text-emerald-800 border-emerald-200'
  if (r === 'good') return 'bg-blue-100 text-blue-800 border-blue-200'
  if (r === 'average') return 'bg-amber-100 text-amber-800 border-amber-200'
  if (r === 'poor') return 'bg-red-100 text-red-800 border-red-200'
  return 'bg-secondary text-secondary-foreground'
}

function getSeverityColor(severity: string): string {
  const s = (severity ?? '').toLowerCase()
  if (s === 'high') return 'bg-red-100 text-red-800 border-red-200'
  if (s === 'medium') return 'bg-amber-100 text-amber-800 border-amber-200'
  if (s === 'low') return 'bg-blue-100 text-blue-800 border-blue-200'
  return 'bg-secondary text-secondary-foreground'
}

function getPriorityColor(priority: string): string {
  const p = (priority ?? '').toLowerCase()
  if (p === 'high') return 'bg-red-100 text-red-800 border-red-200'
  if (p === 'medium') return 'bg-amber-100 text-amber-800 border-amber-200'
  if (p === 'low') return 'bg-emerald-100 text-emerald-800 border-emerald-200'
  return 'bg-secondary text-secondary-foreground'
}

function getDirectionIcon(direction: string) {
  const d = (direction ?? '').toLowerCase()
  if (d === 'up') return <FiArrowUp className="w-4 h-4 text-emerald-600" />
  if (d === 'down') return <FiArrowDown className="w-4 h-4 text-red-500" />
  return <FiMinus className="w-4 h-4 text-muted-foreground" />
}

function getChangeIcon(change: string) {
  const c = (change ?? '').toLowerCase()
  if (c.includes('+') || c.includes('increase')) return <FiTrendingUp className="w-4 h-4 text-emerald-600" />
  if (c.includes('-') || c.includes('decrease') || c.includes('decline')) return <FiTrendingDown className="w-4 h-4 text-red-500" />
  return <FiMinus className="w-4 h-4 text-muted-foreground" />
}

// ===================== GLASS CARD =====================

function GlassCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('backdrop-blur-[16px] bg-white/75 border border-white/20 shadow-md rounded-[0.875rem]', className)}>
      {children}
    </div>
  )
}

// ===================== SIDEBAR =====================

function Sidebar({
  currentView,
  onNavigate,
  activeAgentId,
}: {
  currentView: string
  onNavigate: (view: 'dashboard' | 'preview') => void
  activeAgentId: string | null
}) {
  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: FiBarChart2 },
    { id: 'dashboard' as const, label: 'Report History', icon: FiClock },
    { id: 'dashboard' as const, label: 'Settings', icon: FiSettings },
  ]

  return (
    <div className="w-[240px] min-h-screen flex flex-col backdrop-blur-[16px] bg-white/60 border-r border-white/20">
      <div className="p-6 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
          <FiBarChart2 className="w-5 h-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-sm font-semibold tracking-tight leading-none">Campaign</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Intelligence Hub</p>
        </div>
      </div>

      <Separator className="mx-4" />

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item, idx) => {
          const isActive = idx === 0 && currentView === 'dashboard'
          return (
            <button
              key={idx}
              onClick={() => onNavigate(item.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          )
        })}
      </nav>

      <div className="p-4 mt-auto">
        <GlassCard className="p-3">
          <p className="text-xs font-semibold mb-2 text-foreground">Agent Status</p>
          {AGENTS.map((agent) => (
            <div key={agent.id} className="flex items-center gap-2 py-1.5">
              <div className={cn('w-2 h-2 rounded-full flex-shrink-0', activeAgentId === agent.id ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500')} />
              <div className="min-w-0">
                <p className="text-xs font-medium truncate">{agent.name}</p>
                <p className="text-[10px] text-muted-foreground truncate">{agent.purpose}</p>
              </div>
            </div>
          ))}
        </GlassCard>
      </div>
    </div>
  )
}

// ===================== HEADER =====================

function Header({
  showSampleData,
  onToggleSample,
}: {
  showSampleData: boolean
  onToggleSample: (val: boolean) => void
}) {
  return (
    <div className="h-16 backdrop-blur-[16px] bg-white/60 border-b border-white/20 flex items-center justify-between px-6">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">Campaign Performance Intelligence Hub</h1>
        <p className="text-xs text-muted-foreground">Generate, analyze, and deliver campaign performance reports</p>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
          <Switch id="sample-toggle" checked={showSampleData} onCheckedChange={onToggleSample} />
        </div>
        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
          <FiUser className="w-4 h-4 text-primary" />
        </div>
      </div>
    </div>
  )
}

// ===================== LOADING SKELETON =====================

function ReportSkeleton() {
  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3 mb-4">
        <FiLoader className="w-5 h-5 text-primary animate-spin" />
        <p className="text-sm font-medium text-muted-foreground">Generating your campaign report...</p>
      </div>
      <GlassCard className="p-6 space-y-3">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/6" />
      </GlassCard>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <GlassCard key={i} className="p-4 space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-3 w-32" />
          </GlassCard>
        ))}
      </div>
      <GlassCard className="p-6 space-y-3">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </GlassCard>
    </div>
  )
}

// ===================== DASHBOARD VIEW =====================

function DashboardView({
  campaignNames,
  setCampaignNames,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  selectedKPIs,
  setSelectedKPIs,
  rawData,
  setRawData,
  isGenerating,
  onGenerate,
  reportHistory,
  onViewReport,
  showSampleData,
  errorMsg,
}: {
  campaignNames: string
  setCampaignNames: (v: string) => void
  startDate: string
  setStartDate: (v: string) => void
  endDate: string
  setEndDate: (v: string) => void
  selectedKPIs: string[]
  setSelectedKPIs: (v: string[]) => void
  rawData: string
  setRawData: (v: string) => void
  isGenerating: boolean
  onGenerate: () => void
  reportHistory: HistoryItem[]
  onViewReport: (item: HistoryItem) => void
  showSampleData: boolean
  errorMsg: string | null
}) {
  const displayCampaigns = showSampleData && !campaignNames ? 'Summer Sale 2024, Brand Awareness Q3, Product Launch - Widget Pro' : campaignNames
  const displayStartDate = showSampleData && !startDate ? '2024-07-01' : startDate
  const displayEndDate = showSampleData && !endDate ? '2024-09-30' : endDate
  const displayRawData = showSampleData && !rawData ? 'Campaign,Impressions,Clicks,Conversions,Spend\nSummer Sale 2024,150000,6750,3200,98000\nBrand Awareness Q3,200000,5600,2100,72000\nWidget Pro Launch,120000,2520,1800,75000' : rawData
  const displayHistory = showSampleData ? SAMPLE_HISTORY : reportHistory

  const handleQuickDate = (days: number) => {
    const end = new Date()
    const start = new Date()
    start.setDate(start.getDate() - days)
    setStartDate(start.toISOString().split('T')[0])
    setEndDate(end.toISOString().split('T')[0])
  }

  const handleQuarterDate = () => {
    const now = new Date()
    const quarter = Math.floor(now.getMonth() / 3)
    const start = new Date(now.getFullYear(), quarter * 3 - 3, 1)
    const end = new Date(now.getFullYear(), quarter * 3, 0)
    setStartDate(start.toISOString().split('T')[0])
    setEndDate(end.toISOString().split('T')[0])
  }

  const toggleKPI = (kpi: string) => {
    if (selectedKPIs.includes(kpi)) {
      setSelectedKPIs(selectedKPIs.filter((k) => k !== kpi))
    } else {
      setSelectedKPIs([...selectedKPIs, kpi])
    }
  }

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 max-w-[1400px] mx-auto">
        {/* Left: Report Configuration - 60% */}
        <div className="lg:col-span-3 space-y-6">
          <GlassCard className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <FiFileText className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="text-base font-semibold tracking-tight">Generate New Report</h2>
                <p className="text-xs text-muted-foreground">Configure your campaign performance analysis</p>
              </div>
            </div>

            <div className="space-y-5">
              {/* Campaign Names */}
              <div className="space-y-2">
                <Label htmlFor="campaigns" className="text-sm font-medium flex items-center gap-2">
                  <FiTarget className="w-3.5 h-3.5" />
                  Campaign Names / IDs
                </Label>
                <Input
                  id="campaigns"
                  placeholder="e.g. Summer Sale 2024, Brand Awareness Q3"
                  value={displayCampaigns}
                  onChange={(e) => setCampaignNames(e.target.value)}
                  className="bg-white/50"
                />
                <p className="text-[11px] text-muted-foreground">Separate multiple campaigns with commas</p>
              </div>

              {/* Date Range */}
              <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <FiCalendar className="w-3.5 h-3.5" />
                  Date Range
                </Label>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <Input
                      type="date"
                      value={displayStartDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="bg-white/50"
                    />
                  </div>
                  <span className="self-center text-xs text-muted-foreground">to</span>
                  <div className="flex-1">
                    <Input
                      type="date"
                      value={displayEndDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="bg-white/50"
                    />
                  </div>
                </div>
                <div className="flex gap-2 mt-1">
                  <Button variant="outline" size="sm" onClick={() => handleQuickDate(7)} className="text-xs h-7 bg-white/50">
                    Last 7 days
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleQuickDate(30)} className="text-xs h-7 bg-white/50">
                    Last 30 days
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleQuarterDate} className="text-xs h-7 bg-white/50">
                    Last Quarter
                  </Button>
                </div>
              </div>

              {/* KPI Selection */}
              <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <FiActivity className="w-3.5 h-3.5" />
                  KPIs to Analyze
                </Label>
                <div className="flex flex-wrap gap-3">
                  {KPI_OPTIONS.map((kpi) => (
                    <label key={kpi} className="flex items-center gap-2 cursor-pointer">
                      <Checkbox
                        checked={selectedKPIs.includes(kpi)}
                        onCheckedChange={() => toggleKPI(kpi)}
                      />
                      <span className="text-sm">{kpi}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Raw Data */}
              <div className="space-y-2">
                <Label htmlFor="rawdata" className="text-sm font-medium flex items-center gap-2">
                  <FiHash className="w-3.5 h-3.5" />
                  Raw Campaign Data (optional)
                </Label>
                <Textarea
                  id="rawdata"
                  placeholder="Paste CSV or JSON data here..."
                  value={displayRawData}
                  onChange={(e) => setRawData(e.target.value)}
                  rows={5}
                  className="bg-white/50 font-mono text-xs"
                />
              </div>

              {/* Error Message */}
              {errorMsg && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200">
                  <FiAlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{errorMsg}</p>
                </div>
              )}

              {/* Generate Button */}
              <Button
                onClick={onGenerate}
                disabled={isGenerating}
                className="w-full h-12 text-sm font-semibold bg-primary hover:bg-primary/90 text-primary-foreground"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <FiLoader className="w-4 h-4 mr-2 animate-spin" />
                    Generating Report...
                  </>
                ) : (
                  <>
                    <FiZap className="w-4 h-4 mr-2" />
                    Generate Report
                  </>
                )}
              </Button>
            </div>
          </GlassCard>

          {/* How It Works */}
          <GlassCard className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <FiInfo className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold">How It Works</h3>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[
                { step: '1', title: 'Configure', desc: 'Set campaigns, dates, and KPIs' },
                { step: '2', title: 'Generate', desc: 'AI aggregates data and identifies trends' },
                { step: '3', title: 'Deliver', desc: 'Send formatted reports to Teams' },
              ].map((s) => (
                <div key={s.step} className="text-center space-y-1">
                  <div className="w-8 h-8 rounded-full bg-primary/10 text-primary text-sm font-semibold flex items-center justify-center mx-auto">
                    {s.step}
                  </div>
                  <p className="text-xs font-semibold">{s.title}</p>
                  <p className="text-[11px] text-muted-foreground">{s.desc}</p>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Right: Recent Reports - 40% */}
        <div className="lg:col-span-2 space-y-6">
          <GlassCard className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <FiClock className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="text-base font-semibold tracking-tight">Recent Reports</h2>
                <p className="text-xs text-muted-foreground">
                  {displayHistory.length > 0 ? `${displayHistory.length} reports available` : 'No reports yet'}
                </p>
              </div>
            </div>

            {displayHistory.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <FiFileText className="w-7 h-7 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium text-muted-foreground">No reports generated yet</p>
                <p className="text-xs text-muted-foreground mt-1">Configure and generate your first report</p>
              </div>
            ) : (
              <ScrollArea className="h-[500px]">
                <div className="space-y-3 pr-3">
                  {displayHistory.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => onViewReport(item)}
                      className="w-full text-left p-4 rounded-lg border border-border/50 bg-white/40 hover:bg-white/60 hover:shadow-sm transition-all duration-200 group"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <p className="text-sm font-medium truncate pr-2">{item.campaigns}</p>
                        <Badge
                          variant={item.status === 'Delivered' ? 'default' : 'secondary'}
                          className={cn('text-[10px] flex-shrink-0', item.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : '')}
                        >
                          {item.status}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">{item.date}</span>
                        <FiChevronRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  )
}

// ===================== REPORT PREVIEW VIEW =====================

function ReportPreviewView({
  reportData,
  onBack,
  teamName,
  setTeamName,
  channelName,
  setChannelName,
  isSending,
  sendStatus,
  sendError,
  onSendToTeams,
  teamsResponse,
}: {
  reportData: ReportData
  onBack: () => void
  teamName: string
  setTeamName: (v: string) => void
  channelName: string
  setChannelName: (v: string) => void
  isSending: boolean
  sendStatus: string | null
  sendError: string | null
  onSendToTeams: () => void
  teamsResponse: TeamsDeliveryData | null
}) {
  const metrics = Array.isArray(reportData?.metric_summary) ? reportData.metric_summary : []
  const campaigns = Array.isArray(reportData?.campaign_details) ? reportData.campaign_details : []
  const trends = Array.isArray(reportData?.trend_analysis) ? reportData.trend_analysis : []
  const anomalies = Array.isArray(reportData?.anomalies) ? reportData.anomalies : []
  const recommendations = Array.isArray(reportData?.recommendations) ? reportData.recommendations : []

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Sticky Action Bar */}
      <div className="backdrop-blur-[16px] bg-white/70 border-b border-white/20 px-6 py-3 flex items-center gap-4 flex-wrap">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-2 text-sm">
          <FiArrowLeft className="w-4 h-4" />
          Back
        </Button>
        <Separator orientation="vertical" className="h-6" />
        <div className="flex items-center gap-3 flex-1 flex-wrap">
          <div className="flex items-center gap-2">
            <Label htmlFor="team-input" className="text-xs text-muted-foreground whitespace-nowrap">Team:</Label>
            <Input
              id="team-input"
              placeholder="Team name"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              className="h-8 w-40 text-xs bg-white/50"
            />
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="channel-input" className="text-xs text-muted-foreground whitespace-nowrap">Channel:</Label>
            <Input
              id="channel-input"
              placeholder="Channel name"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              className="h-8 w-40 text-xs bg-white/50"
            />
          </div>
          <Button
            onClick={onSendToTeams}
            disabled={isSending || !teamName || !channelName}
            size="sm"
            className="gap-2 text-xs bg-primary hover:bg-primary/90"
          >
            {isSending ? (
              <>
                <FiLoader className="w-3.5 h-3.5 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <FiSend className="w-3.5 h-3.5" />
                Send to Teams
              </>
            )}
          </Button>
          {sendStatus === 'delivered' && (
            <div className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
              <FiCheckCircle className="w-3.5 h-3.5" />
              <span className="text-xs font-medium">Delivered</span>
            </div>
          )}
          {sendStatus === 'failed' && (
            <div className="flex items-center gap-1.5 text-red-700 bg-red-50 px-3 py-1.5 rounded-lg max-w-md">
              <FiAlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="text-xs font-medium truncate">{sendError || 'Failed to deliver'}</span>
            </div>
          )}
        </div>
      </div>

      {/* Report Content */}
      <ScrollArea className="flex-1">
        <div className="p-6 max-w-[1200px] mx-auto space-y-6">
          {/* Teams Send Error Detail */}
          {sendStatus === 'failed' && sendError && (
            <GlassCard className="p-5 border-red-200 bg-red-50/50">
              <div className="flex items-start gap-3">
                <FiAlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-red-800 mb-1">Teams Delivery Failed</h3>
                  <p className="text-xs text-red-700 leading-relaxed">{sendError}</p>
                  <p className="text-xs text-red-600 mt-2">
                    Please verify your Microsoft Teams integration is connected in Lyzr Studio, then try again.
                  </p>
                </div>
              </div>
            </GlassCard>
          )}

          {/* Teams Delivery Response */}
          {teamsResponse && sendStatus === 'delivered' && (
            <GlassCard className="p-5 border-emerald-200 bg-emerald-50/50">
              <div className="flex items-center gap-2 mb-3">
                <FiCheckCircle className="w-5 h-5 text-emerald-600" />
                <h3 className="text-sm font-semibold text-emerald-800">Teams Delivery Confirmation</h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <p className="font-medium">{teamsResponse?.delivery_status ?? 'Sent'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Team</p>
                  <p className="font-medium">{teamsResponse?.team_name ?? teamName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Channel</p>
                  <p className="font-medium">{teamsResponse?.channel_name ?? channelName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Delivered At</p>
                  <p className="font-medium">{teamsResponse?.delivered_at ?? 'Just now'}</p>
                </div>
              </div>
              {teamsResponse?.message_preview && (
                <div className="mt-3 pt-3 border-t border-emerald-200">
                  <p className="text-xs text-muted-foreground mb-1">Message Preview</p>
                  <p className="text-xs">{teamsResponse.message_preview}</p>
                </div>
              )}
              {teamsResponse?.formatted_report && (
                <div className="mt-3 pt-3 border-t border-emerald-200">
                  <p className="text-xs text-muted-foreground mb-1">Formatted Report</p>
                  <div className="text-xs">{renderMarkdown(teamsResponse.formatted_report)}</div>
                </div>
              )}
            </GlassCard>
          )}

          {/* Executive Summary */}
          {reportData?.executive_summary && (
            <GlassCard className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FiFileText className="w-4 h-4 text-primary" />
                </div>
                <h2 className="text-base font-semibold tracking-tight">Executive Summary</h2>
              </div>
              <div className="text-foreground leading-relaxed">
                {renderMarkdown(reportData.executive_summary)}
              </div>
            </GlassCard>
          )}

          {/* Metric Summary Grid */}
          {metrics.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <FiActivity className="w-4 h-4 text-primary" />
                <h2 className="text-base font-semibold tracking-tight">Key Metrics</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {metrics.map((metric, idx) => (
                  <GlassCard key={idx} className="p-5">
                    <div className="flex items-start justify-between mb-2">
                      <p className="text-xs text-muted-foreground font-medium">{metric?.metric_name ?? 'Metric'}</p>
                      <Badge variant="outline" className={cn('text-[10px] border', getRatingColor(metric?.rating ?? ''))}>
                        {metric?.rating ?? 'N/A'}
                      </Badge>
                    </div>
                    <p className="text-2xl font-bold tracking-tight mb-1">{metric?.value ?? '--'}</p>
                    <div className="flex items-center gap-1.5">
                      {getChangeIcon(String(metric?.change ?? ''))}
                      <span className="text-xs text-muted-foreground">{metric?.change ?? 'No change data'}</span>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          {/* Campaign Details */}
          {campaigns.length > 0 && (
            <GlassCard className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FiTarget className="w-4 h-4 text-primary" />
                </div>
                <h2 className="text-base font-semibold tracking-tight">Campaign Details</h2>
              </div>
              <div className="space-y-4">
                {campaigns.map((campaign, idx) => (
                  <div key={idx} className="p-4 rounded-lg border border-border/50 bg-white/40">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold">{campaign?.campaign_name ?? 'Unnamed Campaign'}</h3>
                      <Badge variant="outline" className={cn('text-[10px] border', getRatingColor(campaign?.performance_rating ?? ''))}>
                        {campaign?.performance_rating ?? 'N/A'}
                      </Badge>
                    </div>

                    {/* Key Metrics */}
                    {campaign?.key_metrics && typeof campaign.key_metrics === 'object' && (
                      <div className="flex flex-wrap gap-3 mb-3">
                        {Object.entries(campaign.key_metrics).map(([key, val]) => (
                          <div key={key} className="px-3 py-1.5 rounded-md bg-secondary/50 text-xs">
                            <span className="text-muted-foreground uppercase tracking-wider">{key}:</span>{' '}
                            <span className="font-semibold">{String(val ?? '')}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {campaign?.key_metrics && typeof campaign.key_metrics === 'string' && (
                      <p className="text-xs text-muted-foreground mb-3">{campaign.key_metrics}</p>
                    )}

                    {/* Highlights */}
                    {Array.isArray(campaign?.highlights) && campaign.highlights.length > 0 && (
                      <div className="space-y-1">
                        {campaign.highlights.map((h, hIdx) => (
                          <div key={hIdx} className="flex items-start gap-2 text-xs">
                            <FiStar className="w-3 h-3 text-amber-500 flex-shrink-0 mt-0.5" />
                            <span>{typeof h === 'string' ? h : String(h)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {typeof campaign?.highlights === 'string' && (
                      <p className="text-xs text-muted-foreground">{campaign.highlights}</p>
                    )}
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* Trend Analysis */}
          {trends.length > 0 && (
            <GlassCard className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FiTrendingUp className="w-4 h-4 text-primary" />
                </div>
                <h2 className="text-base font-semibold tracking-tight">Trend Analysis</h2>
              </div>
              <div className="space-y-3">
                {trends.map((trend, idx) => (
                  <div key={idx} className="flex items-start gap-4 p-4 rounded-lg border border-border/50 bg-white/40">
                    <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0 mt-0.5">
                      {getDirectionIcon(trend?.direction ?? '')}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-semibold">{trend?.trend ?? 'Unnamed Trend'}</h4>
                        <Badge variant="outline" className={cn('text-[10px]', (trend?.direction ?? '').toLowerCase() === 'up' ? 'text-emerald-700 border-emerald-200 bg-emerald-50' : 'text-red-700 border-red-200 bg-red-50')}>
                          {trend?.direction ?? 'N/A'}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{trend?.description ?? ''}</p>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* Anomalies */}
          {anomalies.length > 0 && (
            <GlassCard className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center">
                  <FiAlertTriangle className="w-4 h-4 text-amber-700" />
                </div>
                <h2 className="text-base font-semibold tracking-tight">Anomalies Detected</h2>
              </div>
              <div className="space-y-3">
                {anomalies.map((anomaly, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-4 rounded-lg border border-border/50 bg-white/40">
                    <div className={cn('w-2 h-2 rounded-full flex-shrink-0 mt-1.5', (anomaly?.severity ?? '').toLowerCase() === 'high' ? 'bg-red-500' : (anomaly?.severity ?? '').toLowerCase() === 'medium' ? 'bg-amber-500' : 'bg-blue-500')} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-semibold">{anomaly?.campaign ?? 'Unknown Campaign'}</h4>
                        <Badge variant="outline" className={cn('text-[10px] border', getSeverityColor(anomaly?.severity ?? ''))}>
                          {anomaly?.severity ?? 'Unknown'}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{anomaly?.issue ?? ''}</p>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <GlassCard className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FiZap className="w-4 h-4 text-primary" />
                </div>
                <h2 className="text-base font-semibold tracking-tight">Recommendations</h2>
              </div>
              <div className="space-y-3">
                {recommendations.map((rec, idx) => (
                  <div key={idx} className="p-4 rounded-lg border border-border/50 bg-white/40">
                    <div className="flex items-start gap-3">
                      <div className="w-7 h-7 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                        {idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-sm font-semibold">{rec?.title ?? 'Recommendation'}</h4>
                          <Badge variant="outline" className={cn('text-[10px] border', getPriorityColor(rec?.priority ?? ''))}>
                            {rec?.priority ?? 'N/A'}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed mb-2">{rec?.description ?? ''}</p>
                        {rec?.expected_impact && (
                          <div className="flex items-center gap-1.5 text-xs">
                            <FiTarget className="w-3 h-3 text-primary" />
                            <span className="text-primary font-medium">Expected Impact:</span>
                            <span className="text-muted-foreground">{rec.expected_impact}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* Data Notes */}
          {reportData?.data_notes && (
            <GlassCard className="p-5">
              <div className="flex items-center gap-2 mb-2">
                <FiInfo className="w-4 h-4 text-muted-foreground" />
                <h3 className="text-sm font-medium text-muted-foreground">Data Notes</h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{reportData.data_notes}</p>
            </GlassCard>
          )}

          {/* Spacer for scroll */}
          <div className="h-8" />
        </div>
      </ScrollArea>
    </div>
  )
}

// ===================== PAGE =====================

export default function Page() {
  // View state
  const [currentView, setCurrentView] = useState<'dashboard' | 'preview'>('dashboard')
  const [showSampleData, setShowSampleData] = useState(false)

  // Report generation
  const [isGenerating, setIsGenerating] = useState(false)
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [reportHistory, setReportHistory] = useState<HistoryItem[]>([])
  const [generateError, setGenerateError] = useState<string | null>(null)

  // Teams delivery
  const [isSending, setIsSending] = useState(false)
  const [sendStatus, setSendStatus] = useState<string | null>(null)
  const [sendError, setSendError] = useState<string | null>(null)
  const [teamsResponse, setTeamsResponse] = useState<TeamsDeliveryData | null>(null)

  // Form state
  const [campaignNames, setCampaignNames] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [selectedKPIs, setSelectedKPIs] = useState<string[]>(['CTR', 'ROAS', 'CPA', 'Conversions', 'Spend'])
  const [rawData, setRawData] = useState('')
  const [teamName, setTeamName] = useState('')
  const [channelName, setChannelName] = useState('')

  // Active agent tracking
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // ===================== HANDLERS =====================

  const handleGenerateReport = async () => {
    const effectiveCampaigns = campaignNames || (showSampleData ? 'Summer Sale 2024, Brand Awareness Q3, Product Launch - Widget Pro' : '')
    const effectiveStart = startDate || (showSampleData ? '2024-07-01' : '')
    const effectiveEnd = endDate || (showSampleData ? '2024-09-30' : '')
    const effectiveRawData = rawData || (showSampleData ? 'Campaign,Impressions,Clicks,Conversions,Spend\nSummer Sale 2024,150000,6750,3200,98000\nBrand Awareness Q3,200000,5600,2100,72000\nWidget Pro Launch,120000,2520,1800,75000' : '')

    if (!effectiveCampaigns) {
      setGenerateError('Please enter at least one campaign name or ID.')
      return
    }

    setIsGenerating(true)
    setGenerateError(null)
    setActiveAgentId(REPORT_AGENT_ID)

    const message = `Generate a campaign performance report with the following details:
Campaigns: ${effectiveCampaigns}
Date Range: ${effectiveStart} to ${effectiveEnd}
KPIs to analyze: ${selectedKPIs.join(', ')}
${effectiveRawData ? `\nRaw Campaign Data:\n${effectiveRawData}` : ''}
Please calculate all key metrics (CTR, ROAS, CPA, conversion rates, spend efficiency), identify trends and anomalies, and provide actionable recommendations.`

    try {
      const result = await callAIAgent(message, REPORT_AGENT_ID)

      if (result.success && result?.response?.result) {
        const data = result.response.result as ReportData
        setReportData(data)
        const nowStr = new Date().toLocaleDateString()
        setReportHistory((prev) => [
          {
            id: Date.now(),
            campaigns: effectiveCampaigns,
            date: nowStr,
            status: 'Draft',
            data,
          },
          ...prev,
        ])
        setCurrentView('preview')
        setSendStatus(null)
        setSendError(null)
        setTeamsResponse(null)
      } else {
        const errMsg = result?.error || result?.details || result?.response?.message || 'Failed to generate report. Please try again.'
        setGenerateError(typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg))
      }
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.')
    }

    setIsGenerating(false)
    setActiveAgentId(null)
  }

  const handleSendToTeams = async () => {
    if (!teamName || !channelName || !reportData) return

    setIsSending(true)
    setSendStatus(null)
    setSendError(null)
    setTeamsResponse(null)
    setActiveAgentId(TEAMS_AGENT_ID)

    const metricsSummary = Array.isArray(reportData?.metric_summary)
      ? reportData.metric_summary.map((m: MetricSummaryItem) => `- ${m?.metric_name ?? 'Metric'}: ${m?.value ?? 'N/A'} (${m?.change ?? 'no change'}, Rating: ${m?.rating ?? 'N/A'})`).join('\n')
      : 'No metrics available'

    const trendsSummary = Array.isArray(reportData?.trend_analysis)
      ? reportData.trend_analysis.map((t: TrendItem) => `- ${t?.trend ?? 'Trend'}: ${t?.description ?? ''} (Direction: ${t?.direction ?? 'N/A'})`).join('\n')
      : 'No trends available'

    const recsSummary = Array.isArray(reportData?.recommendations)
      ? reportData.recommendations.map((r: RecommendationItem) => `- [${r?.priority ?? 'N/A'}] ${r?.title ?? 'Recommendation'}: ${r?.description ?? ''}`).join('\n')
      : 'No recommendations available'

    const message = `Please format and send the following campaign performance report to Microsoft Teams.

Team: ${teamName}
Channel: ${channelName}

Report Content:
Executive Summary: ${reportData?.executive_summary ?? 'No summary available'}

Key Metrics:
${metricsSummary}

Trends:
${trendsSummary}

Recommendations:
${recsSummary}

Data Notes: ${reportData?.data_notes ?? 'N/A'}`

    try {
      const result = await callAIAgent(message, TEAMS_AGENT_ID)

      if (result.success && result?.response?.result) {
        const data = result.response.result as TeamsDeliveryData
        setTeamsResponse(data)
        setSendStatus('delivered')
        setReportHistory((prev) =>
          prev.map((r) =>
            r.data === reportData ? { ...r, status: 'Delivered' } : r
          )
        )
      } else {
        const errorDetail = result?.error || result?.response?.message || result?.details || 'Failed to deliver report to Teams.'
        setSendStatus('failed')
        setSendError(errorDetail)
      }
    } catch (err) {
      setSendStatus('failed')
      setSendError(err instanceof Error ? err.message : 'An unexpected error occurred while sending to Teams.')
    }

    setIsSending(false)
    setActiveAgentId(null)
  }

  const handleViewReport = (item: HistoryItem) => {
    setReportData(item.data)
    setSendStatus(item.status === 'Delivered' ? 'delivered' : null)
    setTeamsResponse(null)
    setCurrentView('preview')
  }

  // ===================== RENDER =====================

  return (
    <ErrorBoundary>
      <div
        className="min-h-screen flex font-sans"
        style={{
          background: 'linear-gradient(135deg, hsl(160, 40%, 94%) 0%, hsl(180, 35%, 93%) 30%, hsl(160, 35%, 95%) 60%, hsl(140, 40%, 94%) 100%)',
          letterSpacing: '-0.01em',
          lineHeight: '1.55',
        }}
      >
        {/* Sidebar */}
        <Sidebar
          currentView={currentView}
          onNavigate={(view) => {
            setCurrentView(view)
            setSendStatus(null)
            setTeamsResponse(null)
          }}
          activeAgentId={activeAgentId}
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          <Header showSampleData={showSampleData} onToggleSample={setShowSampleData} />

          {/* Loading state */}
          {isGenerating && currentView === 'dashboard' && <ReportSkeleton />}

          {/* Dashboard View */}
          {currentView === 'dashboard' && !isGenerating && (
            <DashboardView
              campaignNames={campaignNames}
              setCampaignNames={setCampaignNames}
              startDate={startDate}
              setStartDate={setStartDate}
              endDate={endDate}
              setEndDate={setEndDate}
              selectedKPIs={selectedKPIs}
              setSelectedKPIs={setSelectedKPIs}
              rawData={rawData}
              setRawData={setRawData}
              isGenerating={isGenerating}
              onGenerate={handleGenerateReport}
              reportHistory={reportHistory}
              onViewReport={handleViewReport}
              showSampleData={showSampleData}
              errorMsg={generateError}
            />
          )}

          {/* Preview View */}
          {currentView === 'preview' && reportData && (
            <ReportPreviewView
              reportData={reportData}
              onBack={() => setCurrentView('dashboard')}
              teamName={teamName}
              setTeamName={setTeamName}
              channelName={channelName}
              setChannelName={setChannelName}
              isSending={isSending}
              sendStatus={sendStatus}
              sendError={sendError}
              onSendToTeams={handleSendToTeams}
              teamsResponse={teamsResponse}
            />
          )}
        </div>
      </div>
    </ErrorBoundary>
  )
}
