import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { SimulationSpeed } from '../types'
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
  lowStockThreshold: 35,
  criticalThreshold: 15,
  simulationSpeed: 'normal' as SimulationSpeed,
  disturbanceSimulationEnabled: true,
  presentationModeEnabled: false,
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,

      setLowStockThreshold: (value) =>
        set({ lowStockThreshold: Math.min(100, Math.max(1, value)) }),

      setCriticalThreshold: (value) =>
        set({ criticalThreshold: Math.min(100, Math.max(1, value)) }),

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
