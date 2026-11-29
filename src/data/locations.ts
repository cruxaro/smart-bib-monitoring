import type { Location } from '../types'

export const DEFAULT_LOCATION_ID = 'commons'

export const LOCATIONS: Location[] = [
  {
    id: 'jones',
    name: 'Jones',
    description: 'Main dining hall soda dispensing room',
  },
  {
    id: 'harris',
    name: 'Harris',
    description: 'Harris College dining facility',
  },
  {
    id: 'commons',
    name: 'Commons',
    description: 'Commons dining hall soda dispensing room',
  },
  {
    id: 'den-express',
    name: 'Den Express',
    description: 'Express dining soda station',
  },
  {
    id: 'sandwich-works',
    name: 'Sandwich Works',
    description: 'Quick-service sandwich and beverage station',
  },
  {
    id: 'firewheel-flame',
    name: 'Firewheel & Flame',
    description: 'Grill and beverage dispensing area',
  },
  {
    id: 'lonestar-noodle',
    name: 'Lonestar Noodle',
    description: 'Noodle bar beverage dispensing room',
  },
  {
    id: 'txst-catering',
    name: 'TXST Catering',
    description: 'Catering operations syrup inventory',
  },
]