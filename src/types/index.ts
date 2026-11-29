export type BiBStatus = 'healthy' | 'low' | 'critical' | 'empty' | 'unavailable'
export type BiBSize = '5 gal' | '2.5 gal'
export type SimulationSpeed = 'slow' | 'normal' | 'fast'
export type AlertSeverity = 'info' | 'warning' | 'critical'
export type AlertType =
  | 'low_stock'
  | 'critical_stock'
  | 'empty'
  | 'sensor_warning'
  | 'replacement_needed'

export interface Location {
  id: string
  name: string
  description: string
}

export interface BiB {
  id: string
  rackId: string
  slot: number
  label: string
  flavor: string
  size: BiBSize
  grossSensorWeight: number
  tareWeight: number
  hoseOffset: number
  startingNetSyrupWeight: number
}

export interface BiBWithMetrics extends BiB {
  netSyrupWeight: number
  remainingPercent: number | null
  status: BiBStatus
}

export interface Rack {
  id: string
  name: string
  bibs: BiB[]
}

export interface RackWithMetrics {
  id: string
  name: string
  bibs: BiBWithMetrics[]
}

export interface DashboardSummary {
  totalActive: number
  healthy: number
  low: number
  critical: number
}

export interface ThresholdSettings {
  lowStockThreshold: number
  criticalThreshold: number
}

export interface ReplacementRecord {
  id: string
  bibId: string
  rackId: string
  rackName: string
  slot: number
  flavor: string
  size: BiBSize
  timestamp: string
}

export interface Alert {
  id: string
  type: AlertType
  severity: AlertSeverity
  rackId: string
  rackName: string
  slot: number
  flavor: string
  message: string
  suggestedAction: string
  timestamp: string
}

export interface Recommendation {
  id: string
  message: string
  priority: 'high' | 'medium' | 'low'
  relatedRack?: string
}

export interface ReportCardData {
  id: string
  title: string
  value: string
  detail: string
  trend?: string
}
