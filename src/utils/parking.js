export function slotClass(value) {
  const v = Number(value)
  if (v === 0) return 'available'
  if (v === 1) return 'occupied'
  if (v === 2) return 'reserved'
  return 'broken'
}

export function slotTailwindClass(value) {
  const cls = slotClass(value)
  if (cls === 'available') return 'bg-[#3fc46a]'
  if (cls === 'occupied') return 'bg-[#ff5a4f]'
  if (cls === 'reserved') return 'bg-[#f5b400]'
  return 'slot-broken'
}

export function applyReservations(raw, reservations) {
  const result = [...raw]
  const nowH = new Date().getHours()
  let bannerRes = null

  reservations.forEach((r) => {
    if (nowH >= r.startTime && nowH < r.endTime) {
      const count = Math.min(r.reservedSlots, result.length)
      for (let i = 0; i < count; i++) {
        result[i] = 2
      }
      bannerRes = r
    }
  })

  return { merged: result, bannerRes }
}

export function computeParkingStats(parking) {
  const total = parking.length
  const available = parking.filter((v) => Number(v) === 0).length
  const occupied = parking.filter((v) => Number(v) === 1).length
  const reserved = parking.filter((v) => Number(v) === 2).length
  const broken = parking.filter((v) => ![0, 1, 2].includes(Number(v))).length
  const pct = total ? Math.round(((occupied + reserved) / total) * 100) : 0
  return { total, available, occupied, reserved, broken, pct }
}

export function padHour(n) {
  return String(n).padStart(2, '0')
}

export function formatDate(isoStr) {
  const d = new Date(isoStr)
  return d.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function reservationStatus(dateStr, startH, endH) {
  const now = new Date()
  const base = new Date(dateStr)
  const start = new Date(base)
  start.setHours(startH, 0, 0, 0)
  const end = new Date(base)
  end.setHours(endH, 0, 0, 0)
  if (now < start) return 'upcoming'
  if (now >= start && now < end) return 'active'
  return 'past'
}

export const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]
