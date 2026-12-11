export function filterAndSortVehicles(vehicles, { status, q, sortBy, sortDir }) {
  const query = q.trim().toLowerCase()

  const filtered = vehicles.filter((vehicle) => {
    const matchesStatus = status === 'all' || vehicle.status === status
    if (!matchesStatus) return false

    if (!query) return true

    return (
      vehicle.id.toLowerCase().includes(query) ||
      vehicle.plate.toLowerCase().includes(query) ||
      vehicle.driverName.toLowerCase().includes(query) ||
      vehicle.zone.toLowerCase().includes(query)
    )
  })

  const direction = sortDir === 'desc' ? -1 : 1

  return [...filtered].sort((a, b) => {
    if (sortBy === 'speed') {
      return (a.speed - b.speed) * direction
    }

    if (sortBy === 'lastUpdate') {
      return (
        (new Date(a.lastUpdate).getTime() - new Date(b.lastUpdate).getTime()) *
        direction
      )
    }

    const valA = String(a[sortBy] ?? '').toLowerCase()
    const valB = String(b[sortBy] ?? '').toLowerCase()
    return valA.localeCompare(valB) * direction
  })
}