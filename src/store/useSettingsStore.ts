import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { SimulationSpeed } from '../types'
import { DEFAULT_THRESHOLDS, normalizeThresholds } from '../utils/bibCalculations'
import { useInventoryStore } from './useInventoryStore'

export interface SettingsState {
  lowStockThreshold: number
  criticalThreshold: number
  simulationSpeed: SimulationSpeed
  disturbanceSimulationEnabled: boolean
  presentationModeEnabled: boolean
  setLowStockThreshold: (value: number) => void
  setCriticalThreshold: (value: number) => void
  setSimulationSpeed: (value: SimulationSpeed) => void
  setDisturbanceSimulationEnabled: (value: boolean) => void
  setPresentationModeEnabled: (value: boolean) => void
  resetSettings: () => void
  resetDemoData: () => void
}

const DEFAULT_SETTINGS = {
  ...DEFAULT_THRESHOLDS,
  simulationSpeed: 'normal' as SimulationSpeed,
  disturbanceSimulationEnabled: true,
  presentationModeEnabled: false,
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,

      setLowStockThreshold: (value) =>
        set((state) =>
          Number.isFinite(value) ? normalizeThresholds({ ...state, lowStockThreshold: value }) : state,
        ),

      setCriticalThreshold: (value) =>
        set((state) =>
          Number.isFinite(value) ? normalizeThresholds({ ...state, criticalThreshold: value }) : state,
        ),

      setSimulationSpeed: (value) => set({ simulationSpeed: value }),

      setDisturbanceSimulationEnabled: (value) =>
        set({ disturbanceSimulationEnabled: value }),

      setPresentationModeEnabled: (value) => {
        if (value) {
          set({
            presentationModeEnabled: true,
            disturbanceSimulationEnabled: true,
            simulationSpeed: 'fast',
          })
          useInventoryStore.getState().preparePresentationDemo()
        } else {
          set({ presentationModeEnabled: false })
        }
      },

      resetSettings: () => set({ ...DEFAULT_SETTINGS }),

      resetDemoData: () => {
        useInventoryStore.getState().resetInventory()
        set({ ...DEFAULT_SETTINGS })
      },
    }),
    {
      name: 'smart-bib-settings',
      storage: createJSONStorage(() => localStorage),
      merge: (persisted, current) => {
        const saved = persisted as Partial<SettingsState> | undefined
        const speed = saved?.simulationSpeed
        return {
          ...current,
          ...normalizeThresholds({ ...DEFAULT_THRESHOLDS, ...saved }),
          simulationSpeed: speed === 'slow' || speed === 'fast' ? speed : current.simulationSpeed,
          disturbanceSimulationEnabled: typeof saved?.disturbanceSimulationEnabled === 'boolean'
            ? saved.disturbanceSimulationEnabled
            : current.disturbanceSimulationEnabled,
          presentationModeEnabled: saved?.presentationModeEnabled === true,
        }
      },
    },
  ),
)

export function getSimulationDelayMs(
  speed: SimulationSpeed,
  presentationMode = false,
): number {
  if (presentationMode) {
    return 400 + Math.random() * 600
  }

  switch (speed) {
    case 'slow':
      return 5000 + Math.random() * 5000
    case 'fast':
      return 800 + Math.random() * 1200
    case 'normal':
    default:
      return 2000 + Math.random() * 3000
  }
}
