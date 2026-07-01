import { useCallback, useEffect, useState } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import ParkingLot, { ParkingStatsBar } from '../components/ParkingLot'
import { apiFetch } from '../api/client'
import { DAYS, computeParkingStats } from '../utils/parking'

export default function ViewParkingPage() {
  const [historyData, setHistoryData] = useState([])
  const [selectedDay, setSelectedDay] = useState(DAYS[0])
  const [selectedHour, setSelectedHour] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const fetchHistory = useCallback(async () => {
    setLoading(true)
    try {
      const { res, json } = await apiFetch('/parking/history')
      if (!res.ok) throw new Error('failed')
      setHistoryData(json.data || [])
      setError(false)
    } catch (err) {
      console.error(err)
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  const entry = historyData.find((e) => e.day === selectedDay && e.hour === selectedHour)
  const stats = entry ? computeParkingStats(entry.parking) : null
  const pct = (selectedHour / 23) * 100

  return (
    <div className="flex h-screen overflow-hidden bg-content">
      <AdminSidebar />
      <main className="flex flex-1 flex-col overflow-hidden">
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-5 md:px-8">
          <span className="text-[17px] font-bold">View Parkings</span>
          <div className="h-5 w-px bg-slate-200" />
          <span className="text-sm text-slate-500">
            {selectedDay}, {String(selectedHour).padStart(2, '0')}:00
          </span>
          <span className="ml-auto rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-white">History</span>
        </div>

        <div className="flex-1 overflow-y-auto p-5 md:p-7">
          <div className="mb-7 rounded-[14px] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-end gap-6">
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Day</label>
                <div className="flex flex-wrap gap-1.5">
                  {DAYS.map((day) => (
                    <button
                      key={day}
                      type="button"
                      title={day}
                      onClick={() => setSelectedDay(day)}
                      className={`rounded-lg border-[1.5px] px-3.5 py-1.5 text-[13px] font-medium transition ${selectedDay === day ? 'border-accent bg-accent text-white shadow-md' : 'border-slate-200 text-slate-500 hover:border-accent hover:text-accent'}`}
                    >
                      {day.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="min-w-[260px] flex-1">
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Hour</label>
                <div className="flex items-center gap-3">
                  <span className="min-w-[54px] font-mono text-2xl font-medium">
                    {String(selectedHour).padStart(2, '0')} <span className="text-xs text-slate-500">h</span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={23}
                    value={selectedHour}
                    onChange={(e) => setSelectedHour(parseInt(e.target.value, 10))}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-accent"
                    style={{ background: `linear-gradient(to right, #6366f1 0%, #6366f1 ${pct}%, #e2e8f0 ${pct}%, #e2e8f0 100%)` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
              <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-[3px] border-slate-200 border-t-accent" />
              Loading parking history…
            </div>
          ) : error ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
              <p className="text-3xl">⚠️</p>
              <p className="font-semibold">Could not load data</p>
            </div>
          ) : !entry ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-slate-500">
              <p className="text-3xl">🅿️</p>
              <p className="font-semibold text-slate-900">No data for this time slot</p>
              <p className="text-sm">No recorded history for {selectedDay} at {String(selectedHour).padStart(2, '0')}:00.</p>
            </div>
          ) : (
            <>
              <ParkingStatsBar stats={stats} />
              <ParkingLot parking={entry.parking} restaurantLabel="RestoForge" exitLabel="Entry / Exit" />
            </>
          )}
        </div>
      </main>
    </div>
  )
}
