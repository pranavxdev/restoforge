import { useCallback, useEffect, useState } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import { apiFetch } from '../api/client'
import { formatDate, padHour, reservationStatus } from '../utils/parking'

export default function MakeReservationPage() {
  const todayISO = new Date().toISOString().split('T')[0]
  const [date, setDate] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [slots, setSlots] = useState('')
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [alert, setAlert] = useState({ type: '', msg: '' })
  const [errors, setErrors] = useState({})

  const loadReservations = useCallback(async () => {
    setLoading(true)
    try {
      const { res, json } = await apiFetch('/reservation')
      if (res.ok) setReservations(json.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadReservations()
  }, [loadReservations])

  const validate = () => {
    const e = {}
    const startN = parseInt(start, 10)
    const endN = parseInt(end, 10)
    const slotsN = parseInt(slots, 10)
    const now = new Date()

    if (!date) e.date = true
    else {
      const chosen = new Date(date)
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      if (chosen < today) e.date = true
    }
    if (isNaN(startN) || startN < 0 || startN > 23) e.start = true
    if (isNaN(endN) || endN < 1 || endN > 24 || endN <= startN) e.end = true
    if (date === todayISO && !isNaN(startN) && startN < now.getHours()) e.start = true
    if (isNaN(slotsN) || slotsN < 1 || slotsN > 60) e.slots = true
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async () => {
    setAlert({ type: '', msg: '' })
    if (!validate()) return

    setSubmitting(true)
    try {
      const { res, json } = await apiFetch('/reservation', {
        method: 'POST',
        body: JSON.stringify({
          date,
          startTime: parseInt(start, 10),
          endTime: parseInt(end, 10),
          reservedSlots: parseInt(slots, 10),
        }),
      })
      if (!res.ok || !json.success) {
        setAlert({ type: 'error', msg: json.message || 'Failed to create reservation.' })
        return
      }
      setAlert({ type: 'success', msg: `Reservation created for ${formatDate(date)}, ${padHour(parseInt(start, 10))} – ${padHour(parseInt(end, 10))}.` })
      setDate('')
      setStart('')
      setEnd('')
      setSlots('')
      loadReservations()
    } catch {
      setAlert({ type: 'error', msg: 'Network error — could not reach the server.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-content">
      <AdminSidebar />
      <main className="flex flex-1 flex-col overflow-hidden">
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-5 md:px-8">
          <span className="text-[17px] font-bold">Make Reservation</span>
          <div className="h-5 w-px bg-slate-200" />
          <span className="text-sm text-slate-500">
            {loading ? 'Loading…' : `${reservations.length} reservation${reservations.length !== 1 ? 's' : ''}`}
          </span>
          <span className="ml-auto rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-white">Reservations</span>
        </div>

        <div className="flex-1 overflow-y-auto p-5 md:p-7">
          <div className="grid items-start gap-6 lg:grid-cols-[400px_1fr]">
            <div className="overflow-hidden rounded-[14px] border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center gap-2.5 border-b border-slate-200 px-6 py-4">
                <div className="text-sm font-bold">New Reservation</div>
              </div>
              <div className="p-6">
                {alert.msg && (
                  <div className={`mb-4 rounded-lg border px-4 py-3 text-[13px] font-medium ${alert.type === 'success' ? 'border-green-300/30 bg-green-500/10 text-green-900' : 'border-red-300/30 bg-red-500/10 text-red-900'}`}>
                    {alert.msg}
                  </div>
                )}

                <div className="mb-4">
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Date</label>
                  <input type="date" min={todayISO} value={date} onChange={(e) => setDate(e.target.value)} className={`w-full rounded-lg border-[1.5px] px-3 py-2.5 text-sm outline-none focus:border-accent ${errors.date ? 'border-red-400' : 'border-slate-200'}`} />
                </div>

                <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Start Time (hour)</label>
                    <input type="number" min={0} max={23} placeholder="0 – 23" value={start} onChange={(e) => setStart(e.target.value)} className={`w-full rounded-lg border-[1.5px] px-3 py-2.5 text-sm outline-none ${errors.start ? 'border-red-400' : 'border-slate-200'}`} />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">End Time (hour)</label>
                    <input type="number" min={1} max={24} placeholder="1 – 24" value={end} onChange={(e) => setEnd(e.target.value)} className={`w-full rounded-lg border-[1.5px] px-3 py-2.5 text-sm outline-none ${errors.end ? 'border-red-400' : 'border-slate-200'}`} />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Number of Slots</label>
                  <input type="number" min={1} max={60} placeholder="1 – 60" value={slots} onChange={(e) => setSlots(e.target.value)} className={`w-full rounded-lg border-[1.5px] px-3 py-2.5 text-sm outline-none ${errors.slots ? 'border-red-400' : 'border-slate-200'}`} />
                  <p className="mt-1 text-[11px] text-slate-500">Maximum 60 slots per reservation.</p>
                </div>

                <button type="button" disabled={submitting} onClick={submit} className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent py-2.5 text-sm font-semibold text-white shadow-md disabled:opacity-55">
                  {submitting ? 'Creating…' : 'Create Reservation'}
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-[14px] border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 px-6 py-4">
                <div className="text-sm font-bold">All Reservations</div>
                <div className="text-xs text-slate-500">Sorted by date & start time</div>
              </div>
              {loading ? (
                <div className="p-12 text-center">
                  <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-[3px] border-slate-200 border-t-accent" />
                  Loading…
                </div>
              ) : !reservations.length ? (
                <div className="p-12 text-center text-slate-500">
                  <p className="text-3xl">🅿️</p>
                  <p className="font-semibold text-slate-900">No reservations yet</p>
                </div>
              ) : (
                <div>
                  {reservations.map((r, i) => {
                    const status = reservationStatus(r.date, r.startTime, r.endTime)
                    const pillCls =
                      status === 'upcoming'
                        ? 'bg-indigo-500/10 text-accent'
                        : status === 'active'
                          ? 'bg-green-500/10 text-green-800'
                          : 'bg-slate-500/10 text-slate-500'
                    const pillLabel = status === 'upcoming' ? 'Upcoming' : status === 'active' ? 'Active now' : 'Past'
                    return (
                      <div key={i} className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-slate-100 px-6 py-4 last:border-0 hover:bg-slate-50">
                        <div>
                          <div className="text-[13px] font-semibold">{formatDate(r.date)}</div>
                          <div className="font-mono text-xs text-slate-500">{padHour(r.startTime)} → {padHour(r.endTime)}</div>
                          <span className="mt-1 inline-flex rounded-full bg-indigo-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-accent">
                            {r.reservedSlots} slot{r.reservedSlots !== 1 ? 's' : ''}
                          </span>
                        </div>
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${pillCls}`}>{pillLabel}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
