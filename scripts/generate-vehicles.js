import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const VEHICLE_COUNT = 400
const OUTPUT_PATH = path.resolve(__dirname, '../server/data/vehicles.json')

// Synthetic fictional driver name pools (no real people or customer data)
const FIRST_NAMES = [
  'Aamir', 'Bilal', 'Danish', 'Faisal', 'Hamza', 'Imran', 'Junaid', 'Kamran',
  'Nadeem', 'Omar', 'Qasim', 'Rizwan', 'Sajid', 'Tariq', 'Usman', 'Waqas',
  'Yasir', 'Zeeshan', 'Adnan', 'Salman',
]

const LAST_NAMES = [
  'Abbasi', 'Awan', 'Bhatti', 'Chaudhry', 'Gillani', 'Hashmi', 'Janjua',
  'Kayani', 'Malik', 'Mirza', 'Niazi', 'Qureshi', 'Raja', 'Rana', 'Satti',
  'Sheikh', 'Siddiqui', 'Tanoli', 'Tiwana', 'Zafar',
]

// Rawalpindi area anchors for realistic local fleet coordinates
const RAWALPINDI_ZONES = [
  { name: 'Saddar', lat: 33.5975, lng: 73.0515 },
  { name: 'Chaklala Scheme III', lat: 33.5754, lng: 73.0956 },
  { name: 'Bahria Town Phase 7', lat: 33.5223, lng: 73.0972 },
  { name: 'Murree Road', lat: 33.6279, lng: 73.0715 },
  { name: 'Pirwadhai', lat: 33.6352, lng: 73.0308 },
  { name: 'Peshawar Road', lat: 33.6061, lng: 72.9942 },
  { name: 'Rawat Industrial Area', lat: 33.4956, lng: 73.1924 },
  { name: 'Adiala Road', lat: 33.5396, lng: 73.0338 },
  { name: 'Gulraiz Housing', lat: 33.5535, lng: 73.1032 },
  { name: 'Satellite Town', lat: 33.6425, lng: 73.0684 },
]

const PLATE_PREFIXES = ['RI', 'RWP', 'ICT', 'RIL']
const VEHICLE_TYPES = ['Box Truck', 'Delivery Van', 'Cargo Pickup', 'Mini Truck']

// Deterministic pseudo-random generator for reproducible sample data
function createSeededRandom(seed) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

const rand = createSeededRandom(20261205)

function pickStatus() {
  const roll = rand()
  if (roll < 0.55) return 'moving'
  if (roll < 0.80) return 'idle'
  if (roll < 0.92) return 'offline'
  return 'maintenance'
}

function generateVehicles() {
  const usedPlates = new Set()
  const baseTime = Date.now()
  const vehicles = []

  for (let i = 1; i <= VEHICLE_COUNT; i += 1) {
    const id = `VEH-${String(i).padStart(3, '0')}`

    // Generate unique synthetic plate
    let plate = ''
    while (!plate || usedPlates.has(plate)) {
      const prefix = PLATE_PREFIXES[Math.floor(rand() * PLATE_PREFIXES.length)]
      const digits = Math.floor(1000 + rand() * 9000)
      plate = `${prefix}-${digits}`
    }
    usedPlates.add(plate)

    const first = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)]
    const last = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)]
    const zone = RAWALPINDI_ZONES[Math.floor(rand() * RAWALPINDI_ZONES.length)]
    const status = pickStatus()

    // Small realistic offset (~ +/- 1.8 km) around the Rawalpindi zone
    const lat = Number((zone.lat + (rand() - 0.5) * 0.032).toFixed(5))
    const lng = Number((zone.lng + (rand() - 0.5) * 0.036).toFixed(5))

    const speed =
      status === 'moving' ? Math.floor(18 + rand() * 64) : 0

    // Moving/idle updated within last 15 minutes; offline/maintenance within last 6 hours
    const maxAgeMs =
      status === 'moving' || status === 'idle'
        ? 15 * 60 * 1000
        : 6 * 60 * 60 * 1000
    const lastUpdate = new Date(
      baseTime - Math.floor(rand() * maxAgeMs)
    ).toISOString()

    vehicles.push({
      id,
      plate,
      driverName: `${first} ${last}`,
      vehicleType: VEHICLE_TYPES[Math.floor(rand() * VEHICLE_TYPES.length)],
      zone: zone.name,
      status,
      lat,
      lng,
      speed,
      lastUpdate,
    })
  }

  return vehicles
}

const vehicles = generateVehicles()
fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true })
fs.writeFileSync(OUTPUT_PATH, JSON.stringify(vehicles, null, 2), 'utf-8')

console.log(`Generated ${vehicles.length} sample vehicles at ${OUTPUT_PATH}`)