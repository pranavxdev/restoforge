import { useCallback, useEffect, useState } from 'react'
import PublicNavbar from '../components/PublicNavbar'
import ParkingLot, { ParkingStatsBar } from '../components/ParkingLot'
import { LogoIcon } from '../components/LogoIcon'
import { Link } from 'react-router-dom'
import { apiFetch } from '../api/client'
import { applyReservations, computeParkingStats, padHour } from '../utils/parking'

const REFRESH_MS = 5 * 60 * 1000

export default function ParkingPage() {
  const [parkingData, setParkingData] = useState([])
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [lastUpdated, setLastUpdated] = useState('')
  const [countdown, setCountdown] = useState(300)
  const [bannerRes, setBannerRes] = useState(null)

  const fetchCurrent = useCallback(async () => {
    try {
      const { res, json } = await apiFetch('/parking/current')
      if (!res.ok) throw new Error('failed')
      setParkingData(json.data?.parking || [])
      const ts = new Date(json.data?.updatedAt)
      setLastUpdated(ts.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
      setError(false)
    } catch (err) {
      console.error(err)
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchToday = useCallback(async () => {
    try {
      const { res, json } = await apiFetch('/reservation/today')
      if (res.ok) setReservations(json.data || [])
    } catch {
      setReservations([])
    }
  }, [])

  useEffect(() => {
    fetchCurrent()
    fetchToday()
  }, [fetchCurrent, fetchToday])

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          fetchCurrent()
          return 300
        }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [fetchCurrent])

  const { merged, bannerRes: activeBanner } = applyReservations(parkingData, reservations)
  const stats = merged.length ? computeParkingStats(merged) : null
  const displayBanner = bannerRes ?? activeBanner

  useEffect(() => {
    setBannerRes(activeBanner)
  }, [activeBanner])

  const nowH = new Date().getHours()
  const m = Math.floor(countdown / 60)
  const s = countdown % 60

  return (
    <div className="flex min-h-screen flex-col bg-content">
      <PublicNavbar />

      <main className="flex-1 overflow-y-auto px-4 py-7 md:px-8 md:py-7">
        <div className="mb-6 flex flex-wrap items-center gap-4 rounded-[14px] border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <h1 className="text-lg font-bold">Live Parking</h1>
            <p className="text-sm text-slate-500">Real-time sensor data · refreshes every 5 minutes</p>
          </div>
          <div className="ml-auto flex items-center gap-3 text-sm text-slate-500">
            <span className="h-2 w-2 rounded-full bg-green-500" id="refreshDot" />
            {lastUpdated && <span>Last updated: {lastUpdated}</span>}
            <span className="font-mono text-xs">
              Refreshes in {m}:{String(s).padStart(2, '0')}
            </span>
          </div>
        </div>

        {displayBanner && (
          <div className="mb-5 flex items-start gap-2 rounded-lg border border-amber-300/40 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Active reservation: {displayBanner.reservedSlots} slot{displayBanner.reservedSlots !== 1 ? 's' : ''} are reserved until {padHour(displayBanner.endTime)}:00 — shown in yellow above.
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-[3px] border-slate-200 border-t-accent" />
            <p className="font-semibold">Loading parking data…</p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-slate-500">
            <p className="mb-1 text-3xl">⚠️</p>
            <p className="font-semibold text-slate-900">Could not load parking data</p>
            <p className="text-sm">Next retry in 5 minutes.</p>
          </div>
        ) : (
          <>
            {stats && <ParkingStatsBar stats={stats} />}
            <ParkingLot parking={merged} />
          </>
        )}

        {reservations.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 flex items-center gap-2 text-base font-bold">Today&apos;s Reservations</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {reservations.map((r, i) => {
                let pill = 'Upcoming'
                let pillCls = 'bg-indigo-500/10 text-accent'
                if (nowH >= r.startTime && nowH < r.endTime) {
                  pill = 'Active now'
                  pillCls = 'bg-green-500/10 text-green-800'
                } else if (nowH >= r.endTime) {
                  pill = 'Past'
                  pillCls = 'bg-slate-500/10 text-slate-500'
                }
                return (
                  <div key={i} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
                    <div className="h-2 w-2 rounded-full bg-accent" />
                    <div className="flex-1">
                      <div className="font-mono text-sm font-semibold">{padHour(r.startTime)}:00 → {padHour(r.endTime)}:00</div>
                      <div className="text-xs text-slate-500">{r.reservedSlots} slots reserved</div>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${pillCls}`}>{pill}</span>
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </main>

      <footer className="flex items-center justify-between gap-4 border-t border-slate-200 bg-[#080d16] px-6 py-7 md:px-10">
        <Link to="/about" className="flex items-center gap-2 no-underline">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent">
            <LogoIcon className="h-3.5 w-3.5" />
          </div>
          <span className="text-sm font-bold text-slate-500">RestoForge</span>
        </Link>
        <span className="text-xs text-slate-700">© 2024 RestoForge</span>
      </footer>
    </div>
  )
}
