import { create } from 'zustand'
import { DEFAULT_LOCATION_ID, LOCATIONS } from '../data/locations'
import { useInventoryStore } from './useInventoryStore'

interface AppState {
  selectedLocationId: string | null
  setSelectedLocation: (locationId: string) => void
  clearSelectedLocation: () => void
  getSelectedLocationName: () => string | null
}

function syncInventoryLocation(locationId: string | null) {
  if (!locationId) return
  useInventoryStore.getState().setActiveLocation(locationId)
}

export const useAppStore = create<AppState>((set, get) => ({
  selectedLocationId: useInventoryStore.getState().activeLocationId,

  setSelectedLocation: (locationId) => {
    if (!LOCATIONS.some((location) => location.id === locationId)) return
    set({ selectedLocationId: locationId })
    syncInventoryLocation(locationId)
  },

  clearSelectedLocation: () => {
    set({ selectedLocationId: DEFAULT_LOCATION_ID })
    syncInventoryLocation(DEFAULT_LOCATION_ID)
  },

  getSelectedLocationName: () => {
    const id = get().selectedLocationId ?? DEFAULT_LOCATION_ID
    return LOCATIONS.find((loc) => loc.id === id)?.name ?? null
  },
}))