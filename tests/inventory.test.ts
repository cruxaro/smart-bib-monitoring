import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { BiB } from '../src/types/index.ts'
import {
  computeDashboardSummary,
  DEFAULT_THRESHOLDS,
  enrichBiB,
  normalizeThresholds,
} from '../src/utils/bibCalculations.ts'
import { estimateDailyUsageLb, generateReports } from '../src/utils/reports.ts'
import { getFilteredReading } from '../src/utils/sensorReadings.ts'

function makeBiB(netWeight: number, id = 'test-bib'): BiB {
  return {
    id,
    rackId: 'test-rack',
    slot: 1,
    label: 'T1',
    flavor: 'Cola',
    size: '5 gal',
    grossSensorWeight: 8.2 + 0.5 + netWeight,
    tareWeight: 8.2,
    hoseOffset: 0.5,
    startingNetSyrupWeight: 45,
  }
}

test('keeps saved thresholds within slider bounds and strictly ordered', () => {
  assert.deepEqual(normalizeThresholds({ lowStockThreshold: 9.9, criticalThreshold: 50 }), {
    lowStockThreshold: 10,
    criticalThreshold: 9,
  })
  assert.deepEqual(normalizeThresholds({ lowStockThreshold: 120, criticalThreshold: -2 }), {
    lowStockThreshold: 80,
    criticalThreshold: 1,
  })
  assert.deepEqual(
    normalizeThresholds({ lowStockThreshold: NaN, criticalThreshold: Infinity }),
    DEFAULT_THRESHOLDS,
  )
})

test('includes exact threshold boundaries and classifies before display rounding', () => {
  const critical = enrichBiB(makeBiB(45 * 0.15))
  const low = enrichBiB(makeBiB(45 * 0.35))
  assert.equal(critical.status, 'critical')
  assert.equal(low.status, 'low')
  assert.equal(enrichBiB(makeBiB(45 * 0.151)).status, 'low')
  const justAboveLow = enrichBiB(makeBiB(45 * 0.351))
  assert.equal(justAboveLow.remainingPercent, 35)
  assert.equal(justAboveLow.status, 'healthy')
})

test('handles exact tare, below-tare and above-capacity readings', () => {
  assert.equal(enrichBiB(makeBiB(0)).status, 'empty')
  assert.equal(enrichBiB(makeBiB(-1)).netSyrupWeight, 0)
  assert.equal(enrichBiB(makeBiB(60)).remainingPercent, 100)
})

test('marks invalid readings and calibration unavailable and excludes them from active stock', () => {
  const invalidReading = makeBiB(NaN)
  const invalidCalibration = { ...makeBiB(0), startingNetSyrupWeight: 0 }
  assert.equal(enrichBiB(invalidReading).remainingPercent, null)
  assert.equal(enrichBiB(invalidCalibration).status, 'unavailable')
  const racks = [{ id: 'test-rack', name: 'Test rack', bibs: [invalidReading, invalidCalibration] }]
  assert.equal(computeDashboardSummary(racks).totalActive, 0)
  assert.equal(getFilteredReading('test-bib', 0), 0)
  assert.ok(Number.isNaN(getFilteredReading('test-bib', Infinity)))
})

test('estimates consumption per box so overfill cannot erase another box’s usage', () => {
  const bibs = [makeBiB(15), makeBiB(60), makeBiB(NaN)].map((bib) => enrichBiB(bib))
  assert.ok(Math.abs(estimateDailyUsageLb(bibs) - 3.6) < 1e-10)
  assert.equal(estimateDailyUsageLb([]), 0)
  assert.equal(estimateDailyUsageLb([enrichBiB(makeBiB(45))]), 0)
})

test('reports unavailable forecasts for empty inventory or zero usage', () => {
  const empty = generateReports([], DEFAULT_THRESHOLDS, [], [])
  assert.equal(empty.find((report) => report.id === 'daily-usage')?.value, '—')
  assert.equal(empty.find((report) => report.id === 'sensor-health')?.value, '—')
  assert.equal(empty.find((report) => report.id === 'forecast')?.value, '—')

  const rack = { id: 'test-rack', name: 'Test rack', bibs: [makeBiB(45)] }
  const full = generateReports([rack], DEFAULT_THRESHOLDS, [], [])
  assert.equal(full.find((report) => report.id === 'daily-usage')?.value, '0.0 gal')
  assert.equal(full.find((report) => report.id === 'forecast')?.value, '—')
})

test('reports sensor flags independently of stock status and counts empty boxes', () => {
  const rack = { id: 'test-rack', name: 'Test rack', bibs: [makeBiB(0, '1'), makeBiB(45, 'b')] }
  const reports = generateReports([rack], DEFAULT_THRESHOLDS, [], ['b'])
  assert.equal(reports.find((report) => report.id === 'sensor-health')?.value, '50%')
  assert.equal(reports.find((report) => report.id === 'low-stock')?.detail, '0 critical, 0 low, 1 empty.')
})
