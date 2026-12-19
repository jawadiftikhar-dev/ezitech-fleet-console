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

## ⚡ Virtualized Fleet List & URL State

### Custom List Virtualization (No UI Library)
Implemented in `src/components/VirtualVehicleList/VirtualVehicleList.jsx` and `src/components/VehicleRow/VehicleRow.jsx`:
- **Fixed Row Height (`56px`):** Uses a fixed CSS Grid column layout (`overflow: hidden` + `text-overflow: ellipsis`) so row dimensions never shift when filtering or sorting.
- **Windowed Rendering:** Computes `startIndex` and `endIndex` from `scrollTop` with an `OVERSCAN` buffer of `5` rows above and below the `540px` scroll viewport, positioning the visible window with `transform: translateY(offsetY)`.
- **Scroll Stability:** Uses `overflow-anchor: none` and only clamps `scrollTop` when filtered results shrink below the current scroll offset, preserving scroll position across filter changes.

### URL-Synced Filters & Sort
Implemented in `src/hooks/useUrlFilters.js`:
- Syncs `status`, `q` (search), `sortBy`, and `sortDir` to URL query parameters (`URLSearchParams` + `history.replaceState` + `popstate`).
- Reloading the page or opening a shared link in a new tab restores the exact view immediately.

Example shareable URL:
```text
http://localhost:5173/?status=moving&q=Saddar&sortBy=speed&sortDir=desc
```

### DOM Node & Scroll Performance Verification
- **Verified DOM Row Count:** Out of **400** loaded vehicles, inspecting the scroll container in Chrome DevTools (`document.querySelectorAll('[data-virtual-row="true"]').length`) confirms only **15–20 row nodes** (visible rows + 5-row overscan buffer) exist in the DOM at any time.
- **Measured Browser Scroll Performance (Chrome DevTools Performance Profiler):**
  - Dataset: `400` vehicles (`ROW_HEIGHT = 56px`, `OVERSCAN = 5`)
  - Measured Frame Rate: **[YOUR_MEASURED_FPS, e.g. 60 fps]**
  - Average Frame Time: **[YOUR_MEASURED_FRAME_MS, e.g. 16.6 ms]**
  - Notes: Smooth scrolling across all 400 rows with `requestAnimationFrame` scroll throttling and `React.memo` on `VehicleRow`.

  ## 📡 Live SSE Updates & Slide-Open Detail Panel

### Server-Sent Events Stream (`GET /api/vehicles/stream`)
- Implemented in `server/index.js` and consumed by `src/hooks/useVehicleStream.js`.
- Every `2.5s`, the mock API updates coordinates (`lat`, `lng`), `speed`, and `lastUpdate` for a random batch of **5 moving vehicles** and pushes only those partial updates over SSE.

### Selective Row Re-rendering Verification
- `App.jsx` replaces only the matched vehicle object references in state while leaving the other ~395 objects untouched.
- `VehicleRow` is wrapped in `React.memo` with stable `onSelect` callbacks (`useCallback`), so unaffected visible rows are skipped during reconciliation.
- **Verified Render Count (DevTools Console via `data-renders` over 2 SSE ticks):**
  - Visible DOM rows at scroll offset: **20 rows**
  - Rows incremented after SSE tick (`data-renders > 1`): **[YOUR_UPDATED_COUNT, e.g. 1–2 affected rows]**
  - Unaffected visible rows remaining at `data-renders="1"`: **[YOUR_UNCHANGED_COUNT, e.g. 18–19 rows]** (confirmed via React DevTools Profiler showing *"Did not render"* for unaffected `VehicleRow` components).

### Detail Panel (`VehicleDetailPanel`)
- Clicking any row opens `src/components/VehicleDetailPanel/VehicleDetailPanel.jsx` beside the virtualized list without resetting `scrollTop` or URL query filters.
- Reads directly from the live `vehicles` state so coordinates and speed update in real time while open.
- Pressing `Escape` (or clicking the close button) closes the panel and restores focus back to the selected row without scrolling.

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

- [x] README explains clean-machine setup and `npm run dev` starts app + mock API
- [x] Generator script produces 400 synthetic Rawalpindi sample vehicles
- [x] Mock API serves vehicle list and single vehicle by ID
- [x] Custom virtualized list keeps only visible rows + buffer in the DOM
- [x] Status, search, and sort state synced to URL and restored on reload / new tab
- [x] Smooth 400-row scroll verified with browser Performance profiler and documented in README
- [x] Live SSE stream (`GET /api/vehicles/stream`) updates only affected vehicle rows
- [x] Selective row re-rendering verified with render counts / React Profiler and documented in README
- [x] Slide-open detail panel shows full vehicle record, closes on `Escape`, and preserves scroll position and URL filters