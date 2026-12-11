import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import cors from 'cors'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const PORT = process.env.API_PORT || 4000
const DATA_PATH = path.resolve(__dirname, './data/vehicles.json')

const app = express()
app.use(cors())
app.use(express.json())

function loadVehicles() {
  const raw = fs.readFileSync(DATA_PATH, 'utf-8')
  return JSON.parse(raw)
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ezitech-fleet-mock-api' })
})

// GET /api/vehicles (supports optional ?status=moving&q=RI-1234 filtering)
app.get('/api/vehicles', (req, res) => {
  const vehicles = loadVehicles()
  const { status, q } = req.query

  let filtered = vehicles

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
  const vehicles = loadVehicles()
  const targetId = String(req.params.id).toLowerCase()
  const vehicle = vehicles.find((item) => item.id.toLowerCase() === targetId)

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