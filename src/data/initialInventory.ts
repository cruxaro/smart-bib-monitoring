import type { BiB, BiBSize, Rack } from '../types'
import { getFullGrossWeight, getSizeDefaults } from '../utils/bibCalculations'

type BiBConfig = {
  flavor: string
  size: BiBSize
  remainingPercent: number
}

type RackSeed = {
  id: string
  name: string
  prefix: string
  configs: BiBConfig[]
}

type LocationProfile = {
  percentShift: number
  flavorOverrides?: Record<string, string>
  remainingOverrides?: Record<string, number>
}

const BASE_RACKS: RackSeed[] = [
  {
    id: 'rack-a',
    name: 'Rack A',
    prefix: 'A',
    configs: [
      { flavor: 'Coca-Cola', size: '5 gal', remainingPercent: 82 },
      { flavor: 'Diet Coke', size: '5 gal', remainingPercent: 65 },
      { flavor: 'Sprite', size: '5 gal', remainingPercent: 28 },
      { flavor: 'Dr Pepper', size: '5 gal', remainingPercent: 95 },
      { flavor: 'Lemonade', size: '2.5 gal', remainingPercent: 12 },
      { flavor: 'Root Beer', size: '5 gal', remainingPercent: 76 },
      { flavor: 'Fanta Orange', size: '2.5 gal', remainingPercent: 45 },
      { flavor: 'Cherry Coke', size: '5 gal', remainingPercent: 58 },
      { flavor: "Pibb Xtra", size: '5 gal', remainingPercent: 33 },
      { flavor: "Barq's Root Beer", size: '2.5 gal', remainingPercent: 88 },
    ],
  },
  {
    id: 'rack-b',
    name: 'Rack B',
    prefix: 'B',
    configs: [
      { flavor: 'Coca-Cola Zero', size: '5 gal', remainingPercent: 91 },
      { flavor: 'Mountain Dew', size: '5 gal', remainingPercent: 22 },
      { flavor: 'Sweet Tea', size: '5 gal', remainingPercent: 87 },
      { flavor: 'Unsweet Tea', size: '5 gal', remainingPercent: 8 },
      { flavor: 'Powerade', size: '2.5 gal', remainingPercent: 54 },
      { flavor: 'Gatorade Fruit Punch', size: '2.5 gal', remainingPercent: 71 },
      { flavor: 'Minute Maid Lemonade', size: '5 gal', remainingPercent: 41 },
      { flavor: 'Hi-C Fruit Punch', size: '2.5 gal', remainingPercent: 19 },
      { flavor: 'Dasani Sparkling', size: '2.5 gal', remainingPercent: 63 },
      { flavor: 'Fuze Tea', size: '5 gal', remainingPercent: 36 },
    ],
  },
  {
    id: 'rack-c',
    name: 'Rack C',
    prefix: 'C',
    configs: [
      { flavor: 'Pepsi', size: '5 gal', remainingPercent: 74 },
      { flavor: 'Diet Pepsi', size: '5 gal', remainingPercent: 31 },
      { flavor: 'Ginger Ale', size: '2.5 gal', remainingPercent: 14 },
      { flavor: 'Fruit Punch', size: '5 gal', remainingPercent: 52 },
      { flavor: 'Sparkling Water', size: '2.5 gal', remainingPercent: 97 },
      { flavor: 'Starry', size: '5 gal', remainingPercent: 68 },
      { flavor: 'Mello Yello', size: '5 gal', remainingPercent: 25 },
      { flavor: "Seagram's Ginger Ale", size: '2.5 gal', remainingPercent: 44 },
      { flavor: 'Tropicana Punch', size: '5 gal', remainingPercent: 59 },
      { flavor: 'Simply Orange', size: '2.5 gal', remainingPercent: 11 },
    ],
  },
]

const LOCATION_PROFILES: Record<string, LocationProfile> = {
  jones: {
    percentShift: -8,
    flavorOverrides: {
      'rack-a-1': 'Coca-Cola',
      'rack-a-2': 'Diet Coke',
      'rack-a-3': 'Sprite',
      'rack-a-4': 'Dr Pepper',
      'rack-a-5': 'Lemonade',
      'rack-b-3': 'Gold Peak Sweet Tea',
      'rack-b-4': 'Gold Peak Unsweet Tea',
      'rack-b-7': 'Minute Maid Lemonade',
      'rack-c-4': 'Fruit Punch',
      'rack-c-10': 'Fanta Orange',
    },
    remainingOverrides: {
      'rack-a-3': 21,
      'rack-a-5': 9,
      'rack-b-4': 16,
      'rack-c-2': 34,
      'rack-c-10': 12,
    },
  },

  commons: {
    percentShift: 0,
    flavorOverrides: {
      'rack-a-7': 'Fanta Orange',
      'rack-b-8': 'Hi-C Fruit Punch',
      'rack-c-10': 'Simply Orange',
    },
    remainingOverrides: {
      'rack-a-5': 12,
      'rack-b-4': 8,
      'rack-c-3': 14,
      'rack-c-10': 11,
    },
  },

  harris: {
    percentShift: 8,
    flavorOverrides: {
      'rack-a-1': 'Coca-Cola',
      'rack-a-3': 'Sprite',
      'rack-a-5': 'Gold Peak Peach Tea',
      'rack-b-2': 'Minute Maid Lemonade',
      'rack-b-4': 'Dr Pepper',
      'rack-c-2': 'Powerade Blue',
      'rack-c-6': 'Sweet Tea',
      'rack-c-10': 'Fanta Orange',
    },
    remainingOverrides: {
      'rack-a-3': 44,
      'rack-b-4': 18,
      'rack-c-2': 27,
      'rack-c-10': 62,
    },
  },

  'sandwich-works': {
    percentShift: -5,
    flavorOverrides: {
      'rack-a-1': 'Coca-Cola',
      'rack-a-2': 'Coke Zero',
      'rack-a-6': 'Root Beer',
      'rack-b-1': 'Gold Peak Sweet Tea',
      'rack-b-4': 'Gold Peak Unsweet Tea',
      'rack-b-7': 'Lemonade',
      'rack-c-1': 'Raspberry Tea',
      'rack-c-5': 'Sparkling Water',
      'rack-c-10': 'Simply Orange',
    },
    remainingOverrides: {
      'rack-b-4': 6,
      'rack-c-10': 9,
      'rack-a-3': 25,
      'rack-c-2': 30,
    },
  },

  'firewheel-flame': {
    percentShift: -12,
    flavorOverrides: {
      'rack-a-1': 'Coca-Cola',
      'rack-a-4': 'Dr Pepper',
      'rack-a-8': 'Cherry Coke',
      'rack-b-2': 'Mountain Dew',
      'rack-b-5': 'Powerade',
      'rack-b-8': 'Hi-C Fruit Punch',
      'rack-c-4': 'Fruit Punch',
      'rack-c-7': 'Mello Yello',
      'rack-c-10': 'Fanta Orange',
    },
    remainingOverrides: {
      'rack-a-1': 24,
      'rack-a-5': 7,
      'rack-b-2': 14,
      'rack-b-8': 21,
      'rack-c-7': 13,
    },
  },

  'den-express': {
    percentShift: 15,
    flavorOverrides: {
      'rack-a-1': 'Coca-Cola',
      'rack-a-2': 'Diet Coke',
      'rack-a-3': 'Sprite',
      'rack-b-3': 'Sweet Tea',
      'rack-b-5': 'Powerade',
      'rack-c-5': 'Sparkling Water',
      'rack-c-6': 'Starry',
    },
    remainingOverrides: {
      'rack-a-1': 91,
      'rack-a-2': 84,
      'rack-b-3': 72,
      'rack-c-5': 95,
      'rack-c-6': 68,
    },
  },

  'lonestar-noodle': {
    percentShift: -2,
    flavorOverrides: {
      'rack-a-1': 'Coca-Cola',
      'rack-a-3': 'Sprite',
      'rack-a-5': 'Lemonade',
      'rack-b-3': 'Green Tea',
      'rack-b-4': 'Unsweet Tea',
      'rack-b-7': 'Minute Maid Lemonade',
      'rack-c-1': 'Peach Tea',
      'rack-c-8': 'Raspberry Tea',
      'rack-c-10': 'Simply Orange',
    },
    remainingOverrides: {
      'rack-b-3': 17,
      'rack-b-4': 39,
      'rack-c-1': 23,
      'rack-c-10': 46,
    },
  },

  'txst-catering': {
    percentShift: 20,
    flavorOverrides: {
      'rack-a-1': 'Coca-Cola',
      'rack-a-2': 'Diet Coke',
      'rack-a-3': 'Sprite',
      'rack-a-4': 'Dr Pepper',
      'rack-b-3': 'Gold Peak Tea',
      'rack-b-7': 'Lemonade',
      'rack-c-4': 'Fruit Punch',
      'rack-c-5': 'Sparkling Water',
      'rack-c-10': 'Orange Juice',
    },
    remainingOverrides: {
      'rack-a-1': 96,
      'rack-a-2': 88,
      'rack-a-3': 92,
      'rack-b-7': 76,
      'rack-c-10': 81,
    },
  },
}

function clampPercent(value: number): number {
  return Math.max(3, Math.min(98, Math.round(value)))
}

function seededVariation(locationId: string, rackId: string, slot: number): number {
  const key = `${locationId}-${rackId}-${slot}`
  let hash = 0

  for (let index = 0; index < key.length; index += 1) {
    hash = (hash * 31 + key.charCodeAt(index)) % 997
  }

  return (hash % 17) - 8
}

function getProfile(locationId: string): LocationProfile {
  return LOCATION_PROFILES[locationId] ?? LOCATION_PROFILES.commons
}

function createBiB(
  locationId: string,
  rackId: string,
  rackPrefix: string,
  slot: number,
  config: BiBConfig,
): BiB {
  const profile = getProfile(locationId)
  const slotKey = `${rackId}-${slot}`
  const id = `${rackId}-slot-${slot}`

  const flavor = profile.flavorOverrides?.[slotKey] ?? config.flavor
  const remainingPercent =
    profile.remainingOverrides?.[slotKey] ??
    clampPercent(config.remainingPercent + profile.percentShift + seededVariation(locationId, rackId, slot))

  const { tareWeight, startingNetSyrupWeight } = getSizeDefaults(config.size)
  const hoseOffset = config.size === '5 gal' ? 0.5 : 0.3
  const netSyrupWeight = startingNetSyrupWeight * (remainingPercent / 100)
  const grossSensorWeight = tareWeight + hoseOffset + netSyrupWeight

  return {
    id,
    rackId,
    slot,
    label: `${rackPrefix}${slot}`,
    flavor,
    size: config.size,
    grossSensorWeight,
    tareWeight,
    hoseOffset,
    startingNetSyrupWeight,
  }
}

function createRack(locationId: string, rackSeed: RackSeed): Rack {
  return {
    id: rackSeed.id,
    name: rackSeed.name,
    bibs: rackSeed.configs.map((config, index) =>
      createBiB(locationId, rackSeed.id, rackSeed.prefix, index + 1, config),
    ),
  }
}

export function createInitialRacks(locationId = 'commons'): Rack[] {
  return BASE_RACKS.map((rackSeed) => createRack(locationId, rackSeed))
}

export function resetBiBToFull(bib: BiB): BiB {
  const defaults = getSizeDefaults(bib.size)
  return {
    ...bib,
    tareWeight: defaults.tareWeight,
    startingNetSyrupWeight: defaults.startingNetSyrupWeight,
    grossSensorWeight: getFullGrossWeight({
      ...bib,
      ...defaults,
    }),
  }
}