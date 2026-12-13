import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { BiB, BiBSize, DashboardSummary, Rack, ReplacementRecord } from '../types'
import { createInitialRacks, resetBiBToFull } from '../data/initialInventory'
import { DEFAULT_LOCATION_ID, LOCATIONS } from '../data/locations'
import { computeDashboardSummary, enrichBiB } from '../utils/bibCalculations'
import { useSettingsStore } from './useSettingsStore'

interface InventoryState {
  activeLocationId: string
  inventoriesByLocationId: Record<string, Rack[]>
  replacementHistoryByLocationId: Record<string, ReplacementRecord[]>
  sensorWarningBibIdsByLocationId: Record<string, string[]>

  racks: Rack[]
  replacementHistory: ReplacementRecord[]
  sensorWarningBibIds: string[]

  setActiveLocation: (locationId: string) => void
  getRack: (rackId: string) => Rack | undefined
  getSummary: () => DashboardSummary
  runSimulationTick: () => void
  replaceBiB: (bibId: string, flavor: string, size: BiBSize) => boolean
  resetInventory: () => void
  preparePresentationDemo: () => void
}

function updateBiBInRacks(
  racks: Rack[],
  bibId: string,
  updater: (bib: BiB) => BiB,
): Rack[] {
  return racks.map((rack) => ({
    ...rack,
    bibs: rack.bibs.map((bib) => (bib.id === bibId ? updater(bib) : bib)),
  }))
}

function setBiBRemainingPercent(bib: BiB, remainingPercent: number): BiB {
  const netSyrupWeight = bib.startingNetSyrupWeight * (remainingPercent / 100)
  return {
    ...bib,
    grossSensorWeight: bib.tareWeight + bib.hoseOffset + netSyrupWeight,
  }
}

function findBiBContext(racks: Rack[], bibId: string) {
  for (const rack of racks) {
    const bib = rack.bibs.find((b) => b.id === bibId)
    if (bib) return { rack, bib }
  }
  return null
}

function buildActiveLocationUpdate(
  state: InventoryState,
  racks: Rack[],
  replacementHistory = state.replacementHistory,
  sensorWarningBibIds = state.sensorWarningBibIds,
): Partial<InventoryState> {
  const locationId = state.activeLocationId || DEFAULT_LOCATION_ID

  return {
    racks,
    replacementHistory,
    sensorWarningBibIds,
    inventoriesByLocationId: {
      ...state.inventoriesByLocationId,
      [locationId]: racks,
    },
    replacementHistoryByLocationId: {
      ...state.replacementHistoryByLocationId,
      [locationId]: replacementHistory,
    },
    sensorWarningBibIdsByLocationId: {
      ...state.sensorWarningBibIdsByLocationId,
      [locationId]: sensorWarningBibIds,
    },
  }
}

export const useInventoryStore = create<InventoryState>()(
  persist(
    (set, get) => ({
      activeLocationId: DEFAULT_LOCATION_ID,
      inventoriesByLocationId: {
        [DEFAULT_LOCATION_ID]: createInitialRacks(DEFAULT_LOCATION_ID),
      },
      replacementHistoryByLocationId: {},
      sensorWarningBibIdsByLocationId: {},

      racks: createInitialRacks(DEFAULT_LOCATION_ID),
      replacementHistory: [],
      sensorWarningBibIds: [],

      setActiveLocation: (locationId) => {
        set((state) => {
          const nextRacks =
            state.inventoriesByLocationId[locationId] ?? createInitialRacks(locationId)
          const nextHistory = state.replacementHistoryByLocationId[locationId] ?? []
          const nextWarnings = state.sensorWarningBibIdsByLocationId[locationId] ?? []

          return {
            activeLocationId: locationId,
            racks: nextRacks,
            replacementHistory: nextHistory,
            sensorWarningBibIds: nextWarnings,
            inventoriesByLocationId: {
              ...state.inventoriesByLocationId,
              [locationId]: nextRacks,
            },
            replacementHistoryByLocationId: {
              ...state.replacementHistoryByLocationId,
              [locationId]: nextHistory,
            },
            sensorWarningBibIdsByLocationId: {
              ...state.sensorWarningBibIdsByLocationId,
              [locationId]: nextWarnings,
            },
          }
        })
      },

      getRack: (rackId) => get().racks.find((rack) => rack.id === rackId),

      getSummary: () => {
        const { lowStockThreshold, criticalThreshold } = useSettingsStore.getState()
        return computeDashboardSummary(get().racks, {
          lowStockThreshold,
          criticalThreshold,
        })
      },

      runSimulationTick: () => {
        const { disturbanceSimulationEnabled, presentationModeEnabled, criticalThreshold, lowStockThreshold } =
          useSettingsStore.getState()
        if (!disturbanceSimulationEnabled) return

        set((state) => {
          const thresholds = { lowStockThreshold, criticalThreshold }
          const eligible = state.racks.flatMap((rack) => rack.bibs).filter((bib) => {
            const metrics = enrichBiB(bib, thresholds)
            return metrics.status !== 'unavailable' && metrics.netSyrupWeight > 0
          })

          const maxTicks = presentationModeEnabled
            ? Math.min(eligible.length, 3 + Math.floor(Math.random() * 3))
            : Math.min(eligible.length, 1 + Math.floor(Math.random() * 3))
          const shuffled = [...eligible].sort(() => Math.random() - 0.5)
          const targets = shuffled.slice(0, maxTicks)

          let nextRacks = state.racks
          let nextWarnings = [...state.sensorWarningBibIds]

          for (const bib of targets) {
            const decrease = presentationModeEnabled
              ? 0.5 + Math.random() * 1.0
              : 0.1 + Math.random() * 0.35
            const minGross = bib.tareWeight + bib.hoseOffset

            nextRacks = updateBiBInRacks(nextRacks, bib.id, (current) => ({
              ...current,
              grossSensorWeight: Math.max(minGross, current.grossSensorWeight - decrease),
            }))

            const warningChance = presentationModeEnabled ? 0.25 : 0.15
            if (Math.random() < warningChance && !nextWarnings.includes(bib.id)) {
              nextWarnings = [...nextWarnings, bib.id].slice(-8)
            }
          }

          if (nextWarnings.length > 0 && Math.random() < 0.2) {
            nextWarnings = nextWarnings.slice(1)
          } else if (!targets.length) {
            return state
          }

          return buildActiveLocationUpdate(state, nextRacks, state.replacementHistory, nextWarnings)
        })
      },

      replaceBiB: (bibId, flavor, size) => {
        const state = get()
        const context = findBiBContext(state.racks, bibId)
        const trimmedFlavor = flavor.trim()
        if (!context || !trimmedFlavor || (size !== '5 gal' && size !== '2.5 gal')) return false

        const nextRacks = updateBiBInRacks(state.racks, bibId, (bib) =>
          resetBiBToFull({ ...bib, flavor: trimmedFlavor, size }),
        )
        const record: ReplacementRecord = {
          id: `rep-${Date.now()}-${bibId}-${crypto.getRandomValues(new Uint32Array(1))[0]}`,
          bibId,
          rackId: context.rack.id,
          rackName: context.rack.name,
          slot: context.bib.slot,
          flavor: trimmedFlavor,
          size,
          timestamp: new Date().toISOString(),
        }
        const nextHistory = [record, ...state.replacementHistory].slice(0, 50)
        const nextWarnings = state.sensorWarningBibIds.filter((id) => id !== bibId)

        set(buildActiveLocationUpdate(state, nextRacks, nextHistory, nextWarnings))
        return true
      },

      resetInventory: () =>
        set((state) => {
          const locationId = state.activeLocationId || DEFAULT_LOCATION_ID
          const nextRacks = createInitialRacks(locationId)
          return buildActiveLocationUpdate(state, nextRacks, [], [])
        }),

      preparePresentationDemo: () => {
        set((state) => {
          const { criticalThreshold, lowStockThreshold } = useSettingsStore.getState()
          const thresholds = { criticalThreshold, lowStockThreshold }
          const healthyBibs = state.racks.flatMap((rack) =>
            rack.bibs.filter((bib) => enrichBiB(bib, thresholds).status === 'healthy'),
          )

          if (healthyBibs.length < 3) return state

          const shuffled = [...healthyBibs].sort(() => Math.random() - 0.5)
          const criticalTarget = shuffled[0]
          const lowTargets = shuffled.slice(1, 3)

          let nextRacks = state.racks

          nextRacks = updateBiBInRacks(nextRacks, criticalTarget.id, (bib) =>
            setBiBRemainingPercent(bib, criticalThreshold / 2),
          )

          for (const target of lowTargets) {
            nextRacks = updateBiBInRacks(nextRacks, target.id, (bib) =>
              setBiBRemainingPercent(bib, (criticalThreshold + lowStockThreshold) / 2),
            )
          }

          const warningBib = criticalTarget.id
          const nextWarnings = [
            ...state.sensorWarningBibIds.filter((id) => id !== warningBib),
            warningBib,
          ].slice(-8)

          return buildActiveLocationUpdate(state, nextRacks, state.replacementHistory, nextWarnings)
        })
      },
    }),
    {
      name: 'smart-bib-inventory-v2',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        activeLocationId: state.activeLocationId,
        inventoriesByLocationId: state.inventoriesByLocationId,
        replacementHistoryByLocationId: state.replacementHistoryByLocationId,
        sensorWarningBibIdsByLocationId: state.sensorWarningBibIdsByLocationId,
      }),
      merge: (persisted, current) => {
        const persistedState = (persisted ?? {}) as Partial<InventoryState>
        const savedLocation = persistedState.activeLocationId
        const activeLocationId = LOCATIONS.find(({ id }) => id === savedLocation)?.id ?? DEFAULT_LOCATION_ID
        const inventoriesByLocationId =
          persistedState.inventoriesByLocationId ?? current.inventoriesByLocationId
        const replacementHistoryByLocationId =
          persistedState.replacementHistoryByLocationId ??
          current.replacementHistoryByLocationId
        const sensorWarningBibIdsByLocationId =
          persistedState.sensorWarningBibIdsByLocationId ??
          current.sensorWarningBibIdsByLocationId

        return {
          ...current,
          inventoriesByLocationId,
          replacementHistoryByLocationId,
          sensorWarningBibIdsByLocationId,
          activeLocationId,
          racks:
            inventoriesByLocationId[activeLocationId] ??
            createInitialRacks(activeLocationId),
          replacementHistory: replacementHistoryByLocationId[activeLocationId] ?? [],
          sensorWarningBibIds: sensorWarningBibIdsByLocationId[activeLocationId] ?? [],
        }
      },
    },
  ),
)