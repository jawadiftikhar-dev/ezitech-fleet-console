# Ezitech Fleet Console

A front-end fleet monitoring console built for Ezitech's logistics pitch, paired with a synthetic 400-vehicle Rawalpindi sample dataset generator and a local Express mock API.

> **Sample Data Notice:** All 400 vehicles, license plates, driver names, speeds, timestamps, and Rawalpindi coordinates served by this project are **100% synthetic generated sample data** created by `scripts/generate-vehicles.js`. No real people or customer data are used.

---

## 🛠️ Stack Choice & Why

- **React + Vite (Frontend):** Fast dev server, clean component state management for filtering/inspecting 400 live rows, and built-in proxy support so `/api` calls work seamlessly in local development without CORS friction.
- **Node.js + Express (Local Mock API):** Lightweight, explicit HTTP server that gives full control over list filtering, single-vehicle lookups (`/api/vehicles/:id`), status codes (`404` when missing), and future endpoint expansion without framework lock-in.
- **Concurrently (Single-Command Startup):** Runs both the Express mock API (`port 4000`) and the Vite frontend (`port 5173`) together from one `npm run dev` command.

---

## 💻 Running on a Clean Machine

### Prerequisites
- **Node.js** v18+ and **npm**

### 1. Clone & Install

```bash
git clone https://github.com/jawadiftikhar-dev/ezitech-fleet-console.git
cd ezitech-fleet-console
npm install
```

### 2. Start Both the App and Mock API (One Command)

```bash
npm run dev
```

This single command launches:
- **Mock Fleet API:** `http://localhost:4000`
- **Fleet Console UI:** `http://localhost:5173`

### 3. Regenerate the 400 Sample Vehicles (Optional)

A pre-generated `server/data/vehicles.json` file with 400 vehicles is included so the app works immediately. To regenerate fresh deterministic sample data at any time:

```bash
npm run generate
```

---

## 🔌 Mock API Endpoints & Verified Examples

### 1. Get All 400 Vehicles (`GET /api/vehicles`)

Supports optional `?status=moving|idle|offline|maintenance` and `?q=searchTerm` query parameters.

**cURL:**
```bash
curl http://localhost:4000/api/vehicles
```

**PowerShell:**
```powershell
Invoke-RestMethod http://localhost:4000/api/vehicles
```

**Sample Verified Response:**
```json
{
  "total": 400,
  "vehicles": [
    {
      "id": "VEH-001",
      "plate": "RWP-4921",
      "driverName": "Tariq Abbasi",
      "vehicleType": "Delivery Van",
      "zone": "Saddar",
      "status": "moving",
      "lat": 33.60142,
      "lng": 73.04819,
      "speed": 47,
      "lastUpdate": "2026-12-05T06:05:12.110Z"
    }
  ]
}
```

### 2. Get Single Vehicle by ID (`GET /api/vehicles/:id`)

**cURL:**
```bash
curl http://localhost:4000/api/vehicles/VEH-001
```

**PowerShell:**
```powershell
Invoke-RestMethod http://localhost:4000/api/vehicles/VEH-001
```

**Sample Verified Response (`200 OK`):**
```json
{
  "id": "VEH-001",
  "plate": "RWP-4921",
  "driverName": "Tariq Abbasi",
  "vehicleType": "Delivery Van",
  "zone": "Saddar",
  "status": "moving",
  "lat": 33.60142,
  "lng": 73.04819,
  "speed": 47,
  "lastUpdate": "2026-12-05T06:05:12.110Z"
}
```

Unknown IDs return **`404 Not Found`**:
```json
{
  "error": "Vehicle 'VEH-999' not found"
}
```

---

## 📁 Project Structure

```text
ezitech-fleet-console/
├── scripts/
│   └── generate-vehicles.js   # Generates 400 synthetic vehicles around Rawalpindi
├── server/
│   ├── data/
│   │   └── vehicles.json      # Generated 400-vehicle sample dataset
│   └── index.js               # Express local mock API
├── src/
│   ├── App.jsx                # Fleet Console shell fetching list & single vehicle
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── vite.config.js             # Vite dev server + /api proxy to port 4000
└── package.json
```

---

## ✅ Checklist

- [x] README explains clean-machine setup and one command (`npm run dev`) starts both app and mock API
- [x] Generator script produces 400 synthetic sample vehicles around Rawalpindi
- [x] Mock API returns vehicle list (`GET /api/vehicles`) and single vehicle by ID (`GET /api/vehicles/:id`), verified with example requests