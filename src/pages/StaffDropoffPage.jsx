import { useCallback, useEffect, useState } from 'react'
import StaffNavbar from '../components/StaffNavbar'
import LeafletMapPicker, { coordsFromArray, coordsToArray } from '../components/LeafletMapPicker'
import { apiFetch } from '../api/client'

function CoordLabel({ coords, color }) {
  if (coords.lng == null || coords.lat == null) {
    return <span className="text-xs text-slate-400">Click the map to choose a location</span>
  }
  return (
    <span className="flex items-center gap-1.5 font-mono text-xs">
      <span className="inline-block h-2 w-2 rounded-full" style={{ background: color }} />
      {coords.lng.toFixed(5)}, {coords.lat.toFixed(5)}
    </span>
  )
}

function RoutePreview({ route }) {
  if (!route) {
    return (
      <div className="py-8 text-center text-slate-500">
        <div className="mb-2 text-3xl">🗺️</div>
        <p className="text-sm font-semibold text-slate-900">No route loaded</p>
      </div>
    )
  }

  const rows = [
    { type: 'start', label: 'Start Point', coords: route.startPoint, color: 'bg-green-500' },
    ...(route.dropoffs || []).map((d, i) => ({ type: 'stop', label: `Stop ${i + 1}`, coords: d, color: 'bg-amber-400' })),
    { type: 'end', label: 'End Point', coords: route.endPoint, color: 'bg-red-500' },
  ]

  return (
    <div className="space-y-0">
      {rows.map((row, i) => (
        <div key={i}>
          <div className="flex items-start gap-3 py-3">
            <div className={`mt-0.5 h-8 w-8 shrink-0 rounded-lg ${row.color} opacity-80`} />
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{row.label}</div>
              <div className="font-mono text-sm text-slate-800">
                {row.coords?.length === 2 ? `${row.coords[0].toFixed(5)}, ${row.coords[1].toFixed(5)}` : 'Not set'}
              </div>
            </div>
          </div>
          {i < rows.length - 1 && <div className="ml-4 h-4 border-l-2 border-dashed border-slate-200" />}
        </div>
      ))}
    </div>
  )
}

export default function StaffDropoffPage() {
  const [route, setRoute] = useState(null)
  const [sync, setSync] = useState({ msg: 'Loading…', type: 'indigo' })
  const [startCoords, setStartCoords] = useState({ lng: null, lat: null })
  const [endCoords, setEndCoords] = useState({ lng: null, lat: null })
  const [newDropCoords, setNewDropCoords] = useState({ lng: null, lat: null })
  const [alerts, setAlerts] = useState({ ep: null, drop: null })
  const [loading, setLoading] = useState({ ep: false, drop: false })

  const fetchRoute = useCallback(async () => {
    setSync({ msg: 'Loading…', type: 'indigo' })
    try {
      const { res, json } = await apiFetch('/route')
      if (!res.ok || !json.success) throw new Error(json.message)
      setRoute(json.data)
      if (json.data.startPoint) setStartCoords(coordsFromArray(json.data.startPoint))
      if (json.data.endPoint) setEndCoords(coordsFromArray(json.data.endPoint))
      setSync({ msg: 'Synced', type: 'green' })
    } catch (err) {
      console.error(err)
      setSync({ msg: 'Could not load route', type: 'red' })
      setRoute(null)
    }
  }, [])

  useEffect(() => {
    fetchRoute()
  }, [fetchRoute])

  const isFloat = (v) => v != null && v !== '' && !isNaN(parseFloat(v))

  const saveEndpoints = async () => {
    if (!isFloat(startCoords.lng) || !isFloat(startCoords.lat) || !isFloat(endCoords.lng) || !isFloat(endCoords.lat)) {
      setAlerts({ ep: { type: 'error', msg: 'Please pick start and end points on the maps.' } })
      return
    }
    setLoading((l) => ({ ...l, ep: true }))
    try {
      const { res, json } = await apiFetch('/route/endpoints', {
        method: 'PUT',
        body: JSON.stringify({
          startPoint: coordsToArray(startCoords),
          endPoint: coordsToArray(endCoords),
        }),
      })
      if (!res.ok || !json.success) throw new Error(json.message)
      setRoute(json.data)
      setSync({ msg: 'Saved', type: 'green' })
      setAlerts({ ep: { type: 'success', msg: 'Endpoints saved successfully.' } })
    } catch (err) {
      setAlerts({ ep: { type: 'error', msg: err.message || 'Failed to save endpoints.' } })
      setSync({ msg: 'Save failed', type: 'red' })
    } finally {
      setLoading((l) => ({ ...l, ep: false }))
    }
  }

  const addDropoff = async () => {
    if (!isFloat(newDropCoords.lng) || !isFloat(newDropCoords.lat)) {
      setAlerts({ drop: { type: 'error', msg: 'Pick a drop-off location on the map.' } })
      return
    }
    setLoading((l) => ({ ...l, drop: true }))
    try {
      const { res, json } = await apiFetch('/route/dropoffs', {
        method: 'POST',
        body: JSON.stringify({ coordinates: coordsToArray(newDropCoords) }),
      })
      if (!res.ok || !json.success) throw new Error(json.message)
      setRoute(json.data)
      setNewDropCoords({ lng: null, lat: null })
      setSync({ msg: 'Saved', type: 'green' })
      setAlerts({ drop: { type: 'success', msg: `Stop ${json.data.dropoffs.length} added.` } })
    } catch (err) {
      setAlerts({ drop: { type: 'error', msg: err.message || 'Failed to add drop-off.' } })
    } finally {
      setLoading((l) => ({ ...l, drop: false }))
    }
  }

  const deleteDropoff = async (index) => {
    try {
      const { res, json } = await apiFetch(`/route/dropoffs/${index}`, { method: 'DELETE' })
      if (!res.ok || !json.success) throw new Error(json.message)
      setRoute(json.data)
      setAlerts({ drop: { type: 'success', msg: 'Stop removed.' } })
    } catch (err) {
      setAlerts({ drop: { type: 'error', msg: err.message || 'Failed to remove stop.' } })
    }
  }

  const syncDot =
    sync.type === 'green' ? 'bg-green-500' : sync.type === 'red' ? 'bg-red-500' : sync.type === 'indigo' ? 'bg-accent' : 'bg-slate-400'

  return (
    <div className="flex min-h-screen flex-col bg-content">
      <StaffNavbar />

      <main className="flex-1 overflow-y-auto px-4 py-6 md:px-8">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold">Configure Dropoff Route</h1>
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500">
            <span className={`h-2 w-2 rounded-full ${syncDot}`} />
            {sync.msg}
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <div className="space-y-6">
            <div className="rounded-[14px] border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="text-sm font-bold">Route Endpoints</h2>
                <p className="text-xs text-slate-500">Click the maps to set start and end points</p>
              </div>
              <div className="space-y-5 p-6">
                {alerts.ep && (
                  <div className={`rounded-lg border px-3 py-2 text-xs font-medium ${alerts.ep.type === 'success' ? 'border-green-300/30 bg-green-500/10 text-green-900' : 'border-red-300/30 bg-red-500/10 text-red-900'}`}>
                    {alerts.ep.msg}
                  </div>
                )}
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Start Point</label>
                  <CoordLabel coords={startCoords} color="#3fc46a" />
                  <div className="mt-2">
                    <LeafletMapPicker mapKey="start" coords={startCoords} onCoordsChange={setStartCoords} />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">End Point</label>
                  <CoordLabel coords={endCoords} color="#ff5a4f" />
                  <div className="mt-2">
                    <LeafletMapPicker mapKey="end" coords={endCoords} onCoordsChange={setEndCoords} />
                  </div>
                </div>
                <button type="button" disabled={loading.ep} onClick={saveEndpoints} className="w-full rounded-lg bg-accent py-2.5 text-sm font-semibold text-white disabled:opacity-50">
                  {loading.ep ? 'Saving…' : 'Save Endpoints'}
                </button>
              </div>
            </div>

            <div className="rounded-[14px] border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="text-sm font-bold">Drop-off Stops</h2>
                <p className="text-xs text-slate-500">
                  {route?.dropoffs?.length ? `${route.dropoffs.length} stop(s) configured` : 'No stops yet'}
                </p>
              </div>
              <div className="p-6">
                {alerts.drop && (
                  <div className={`mb-4 rounded-lg border px-3 py-2 text-xs font-medium ${alerts.drop.type === 'success' ? 'border-green-300/30 bg-green-500/10 text-green-900' : 'border-red-300/30 bg-red-500/10 text-red-900'}`}>
                    {alerts.drop.msg}
                  </div>
                )}

                {!route?.dropoffs?.length ? (
                  <p className="mb-4 text-center text-sm text-slate-500">No drop-off points yet.</p>
                ) : (
                  <div className="mb-4 space-y-2">
                    {route.dropoffs.map((coords, i) => (
                      <div key={i} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">{i + 1}</span>
                        <span className="flex-1 font-mono text-xs">{coords[0].toFixed(5)} / {coords[1].toFixed(5)}</span>
                        <button type="button" onClick={() => deleteDropoff(i)} className="rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-xs font-semibold text-red-800">
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Add New Stop</label>
                <CoordLabel coords={newDropCoords} color="#6366f1" />
                <div className="mt-2 mb-4">
                  <LeafletMapPicker mapKey="newDrop" coords={newDropCoords} onCoordsChange={setNewDropCoords} />
                </div>
                <button type="button" disabled={loading.drop} onClick={addDropoff} className="w-full rounded-lg border border-accent bg-indigo-500/10 py-2.5 text-sm font-semibold text-accent disabled:opacity-50">
                  {loading.drop ? 'Adding…' : 'Add Drop-off Stop'}
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-[14px] border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="text-sm font-bold">Current Route Configuration</h2>
              <p className="text-xs text-slate-500">Live view — updates after each save</p>
            </div>
            <div className="p-6">
              <RoutePreview route={route} />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
