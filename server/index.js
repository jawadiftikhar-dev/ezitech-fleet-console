import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import cors from 'cors'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const PORT = process.env.API_PORT || 4000
const DATA_PATH = path.resolve(__dirname, './data/vehicles.json')
const STREAM_INTERVAL_MS = 2500
const BATCH_SIZE = 5

const app = express()
app.use(cors())
app.use(express.json())

// Hold live fleet state in memory so list, detail, and SSE stream stay consistent
let vehiclesState = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'))

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function generatePositionBatch() {
  const movingVehicles = vehiclesState.filter((v) => v.status === 'moving')
  if (movingVehicles.length === 0) return []

  const updates = []
  const usedIds = new Set()
  const count = Math.min(BATCH_SIZE, movingVehicles.length)

  while (updates.length < count) {
    const pick =
      movingVehicles[Math.floor(Math.random() * movingVehicles.length)]
    if (usedIds.has(pick.id)) continue
    usedIds.add(pick.id)

    const nextLat = Number(
      clamp(pick.lat + (Math.random() - 0.5) * 0.0018, 33.47, 33.67).toFixed(5)
    )
    const nextLng = Number(
      clamp(pick.lng + (Math.random() - 0.5) * 0.0018, 72.93, 73.22).toFixed(5)
    )
    const nextSpeed = clamp(
      pick.speed + Math.floor(Math.random() * 9) - 4,
      15,
      88
    )
    const lastUpdate = new Date().toISOString()

    // Update server in-memory state
    pick.lat = nextLat
    pick.lng = nextLng
    pick.speed = nextSpeed
    pick.lastUpdate = lastUpdate

    updates.push({
      id: pick.id,
      lat: nextLat,
      lng: nextLng,
      speed: nextSpeed,
      lastUpdate,
    })
  }

  return updates
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'fleet-console-mock-api' })
})

// Server-Sent Events (SSE) endpoint — MUST stay above /api/vehicles/:id
app.get('/api/vehicles/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders?.()

  res.write(
    `event: connected\ndata: ${JSON.stringify({ status: 'connected' })}\n\n`
  )

  const timer = setInterval(() => {
    const updates = generatePositionBatch()
    if (updates.length > 0) {
      res.write(
        `event: positions\ndata: ${JSON.stringify({
          updatedAt: new Date().toISOString(),
          updates,
        })}\n\n`
      )
    }
  }, STREAM_INTERVAL_MS)

  req.on('close', () => {
    clearInterval(timer)
    res.end()
  })
})

// GET /api/vehicles
app.get('/api/vehicles', (req, res) => {
  const { status, q } = req.query
  let filtered = vehiclesState

  if (status && status !== 'all') {
    filtered = filtered.filter(
      (vehicle) => vehicle.status.toLowerCase() === String(status).toLowerCase()
    )
  }

  if (q) {
    const query = String(q).trim().toLowerCase()
    filtered = filtered.filter(
      (vehicle) =>
        vehicle.id.toLowerCase().includes(query) ||
        vehicle.plate.toLowerCase().includes(query) ||
        vehicle.driverName.toLowerCase().includes(query) ||
        vehicle.zone.toLowerCase().includes(query)
    )
  }

  res.json({
    total: filtered.length,
    vehicles: filtered,
  })
})

// GET /api/vehicles/:id
app.get('/api/vehicles/:id', (req, res) => {
  const targetId = String(req.params.id).toLowerCase()
  const vehicle = vehiclesState.find(
    (item) => item.id.toLowerCase() === targetId
  )

  if (!vehicle) {
    return res.status(404).json({
      error: `Vehicle '${req.params.id}' not found`,
    })
  }

  return res.json(vehicle)
})

app.listen(PORT, () => {
  console.log(`Mock Fleet API running at http://localhost:${PORT}`)
})