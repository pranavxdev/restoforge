import { useCallback, useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import * as turf from '@turf/turf'
import { MAPBOX_TOKEN, apiFetch } from '../api/client'
import { accidentGeoJSON } from '../data/accidentData'
import { useIsMobile } from '../hooks/useMediaQuery'

const DEFAULT_CENTER = [57.485, -20.19]
const EMPTY_GEOJSON = { type: 'FeatureCollection', features: [] }

const MAP_STYLES = [
  { value: 'mapbox://styles/mapbox/dark-v11', label: 'Dark' },
  { value: 'mapbox://styles/mapbox/light-v11', label: 'Light' },
  { value: 'mapbox://styles/mapbox/navigation-night-v1', label: 'Nav Night' },
  { value: 'mapbox://styles/mapbox/navigation-day-v1', label: 'Nav Day' },
  { value: 'mapbox://styles/mapbox/satellite-streets-v12', label: 'Satellite' },
  { value: 'mapbox://styles/mapbox/outdoors-v12', label: 'Outdoors' },
  { value: 'mapbox://styles/mapbox/streets-v12', label: 'Streets' },
]

function statusDotClass(type) {
  if (type === 'green') return 'bg-[#3fc46a]'
  if (type === 'red') return 'bg-[#ff5a4f]'
  if (type === 'indigo') return 'bg-accent'
  return 'bg-slate-400'
}

export default function MapNavigator() {
  const mapContainerRef = useRef(null)
  const mapRef = useRef(null)
  const markersRef = useRef([])
  const liveMarkerRef = useRef(null)
  const geoWatchRef = useRef(null)
  const routeIntervalRef = useRef(null)
  const mapLoadedRef = useRef(false)
  const isNavigatingRef = useRef(false)
  const usingFallbackRef = useRef(false)
  const currentGpsRef = useRef(null)
  const lastSpokenRef = useRef('')
  const dbStartRef = useRef([57.478, -20.158])
  const dbEndRef = useRef([57.49, -20.23])
  const dbDropoffsRef = useRef([])
  const hasRouteRef = useRef(false)

  const isMobile = useIsMobile(760)
  const [panelOpen, setPanelOpen] = useState(() => typeof window !== 'undefined' && window.innerWidth > 760)
  const [status, setStatus] = useState({ msg: 'Map initialising…', type: 'idle' })
  const [distance, setDistance] = useState('— km')
  const [duration, setDuration] = useState('— min')
  const [directions, setDirections] = useState(['Click Generate Route to begin.'])
  const [voiceOn, setVoiceOn] = useState(true)
  const [unsafeRoute, setUnsafeRoute] = useState(false)
  const [safeRoute, setSafeRoute] = useState(false)
  const [mapStyle, setMapStyle] = useState(MAP_STYLES[0].value)
  const [mapReady, setMapReady] = useState(false)
  const [isNavigating, setIsNavigating] = useState(false)
  const [navButtons, setNavButtons] = useState({ canCalc: false, canStart: false, showStop: false })

  useEffect(() => {
    if (isMobile) setPanelOpen(false)
    else setPanelOpen(true)
  }, [isMobile])

  const setStatusState = useCallback((msg, type = 'idle') => {
    setStatus({ msg, type })
  }, [])

  const initializeCustomLayers = useCallback((map) => {
    if (map.getSource('route')) return

    map.addSource('route', { type: 'geojson', data: EMPTY_GEOJSON })
    map.addLayer({
      id: 'route-layer',
      type: 'line',
      source: 'route',
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: {
        'line-color': ['case', ['==', ['get', 'isSafe'], false], '#ff5a4f', '#2563EB'],
        'line-width': 8,
        'line-opacity': 0.75,
      },
    })

    map.addLayer({
      id: 'route-arrows',
      type: 'symbol',
      source: 'route',
      layout: {
        'symbol-placement': 'line',
        'text-field': '▶',
        'text-size': 14,
        'symbol-spacing': 90,
        'text-keep-upright': false,
      },
      paint: {
        'text-color': '#ffffff',
        'text-halo-color': ['case', ['==', ['get', 'isSafe'], false], '#ff5a4f', '#2563EB'],
        'text-halo-width': 1.5,
      },
    })

    map.addSource('mapbox-traffic', {
      type: 'vector',
      url: 'mapbox://mapbox.mapbox-traffic-v1',
    })
    map.addLayer({
      id: 'live-traffic-layer',
      source: 'mapbox-traffic',
      'source-layer': 'traffic',
      type: 'line',
      layout: { 'line-join': 'round', 'line-cap': 'round', visibility: 'none' },
      paint: {
        'line-width': 5,
        'line-color': ['match', ['get', 'congestion'], 'heavy', '#f5b400', 'severe', '#ff5a4f', 'transparent'],
      },
    })

    map.addSource('accidents', { type: 'geojson', data: EMPTY_GEOJSON })
    map.addLayer({
      id: 'accident-zones',
      type: 'line',
      source: 'accidents',
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': '#ff5a4f', 'line-width': 5, 'line-opacity': 0.85 },
    })
  }, [])

  const analyzeSafetySegments = useCallback((map, coords) => {
    const routeLine = turf.lineString(coords)
    const segments = turf.lineSegment(routeLine)
    let globalUnsafe = false
    const intersectedAccidents = new Set()

    segments.features.forEach((seg) => {
      let safe = true
      const mid = turf.midpoint(seg.geometry.coordinates[0], seg.geometry.coordinates[1])

      accidentGeoJSON.features.forEach((acc) => {
        turf.flatten(acc).features.forEach((flatLine) => {
          const intersects = turf.lineIntersect(seg, flatLine).features.length > 0
          const dist = turf.pointToLineDistance(mid, flatLine, { units: 'meters' })
          if (intersects || dist < 15) {
            safe = false
            globalUnsafe = true
            intersectedAccidents.add(acc)
          }
        })
      })

      seg.properties.isSafe = safe
    })

    if (map.getSource('accidents')) {
      map.getSource('accidents').setData({
        type: 'FeatureCollection',
        features: Array.from(intersectedAccidents),
      })
    }

    setUnsafeRoute(globalUnsafe)
    setSafeRoute(!globalUnsafe)
    return segments
  }, [])

  const renderMarkers = useCallback((map, start, dropoffs, end) => {
    markersRef.current.forEach((m) => m.remove())
    markersRef.current = []

    const startM = new mapboxgl.Marker({ color: '#3fc46a' })
      .setLngLat(start)
      .setPopup(new mapboxgl.Popup({ closeButton: false }).setHTML('<b>Your Location</b>'))
      .addTo(map)
    markersRef.current.push(startM)

    dropoffs.forEach((d, i) => {
      const dM = new mapboxgl.Marker({ color: '#f5b400' })
        .setLngLat(d)
        .setPopup(new mapboxgl.Popup({ closeButton: false }).setHTML(`<b>Stop ${i + 1}</b>`))
        .addTo(map)
      markersRef.current.push(dM)
    })

    const endM = new mapboxgl.Marker({ color: '#6366f1' })
      .setLngLat(end)
      .setPopup(new mapboxgl.Popup({ closeButton: false }).setHTML('<b>RestoForge</b>'))
      .addTo(map)
    markersRef.current.push(endM)
  }, [])

  const getStartingLocation = useCallback(() => {
    return new Promise((resolve) => {
      if (currentGpsRef.current) {
        resolve(currentGpsRef.current)
        return
      }
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve([pos.coords.longitude, pos.coords.latitude]),
          () => resolve(dbStartRef.current),
          { enableHighAccuracy: true, timeout: 4000 },
        )
      } else {
        resolve(dbStartRef.current)
      }
    })
  }, [])

  const calculateRoute = useCallback(
    async (retryWithFallback = false) => {
      const map = mapRef.current
      if (!map || !mapLoadedRef.current) return

      setStatusState(retryWithFallback ? 'Indoor detected — using simulation…' : 'Calculating route…', 'indigo')

      let startPt
      if (retryWithFallback) {
        startPt = [57.478, -20.158]
        usingFallbackRef.current = true
      } else {
        startPt = await getStartingLocation()
        usingFallbackRef.current = false
      }

      const allPoints = [startPt, ...dbDropoffsRef.current, dbEndRef.current]
      const radiusesStr = allPoints.map(() => 'unlimited').join(';')
      const coordsStr = allPoints.map((p) => p.join(',')).join(';')
      const url = `https://api.mapbox.com/directions/v5/mapbox/driving-traffic/${coordsStr}?geometries=geojson&steps=true&overview=full&radiuses=${radiusesStr}&access_token=${MAPBOX_TOKEN}`

      try {
        const res = await fetch(url)
        const data = await res.json()

        if (data.code !== 'Ok') {
          if (!retryWithFallback) return calculateRoute(true)
          setStatusState(`API error: ${data.message || data.code}`, 'red')
          map.easeTo({ pitch: 0 })
          return
        }

        const route = data.routes[0]
        const segmented = analyzeSafetySegments(map, route.geometry.coordinates)
        map.getSource('route').setData(segmented)

        setDistance(`${(route.distance / 1000).toFixed(2)} km`)
        setDuration(`${Math.round(route.duration / 60)} min`)
        hasRouteRef.current = true

        const steps = route.legs.flatMap((l) => l.steps)
        setDirections(steps.length ? steps.map((s) => s.maneuver.instruction) : ['No directions available.'])

        if (isNavigatingRef.current && voiceOn && steps.length) {
          const instr = steps[0].maneuver.instruction
          if (instr !== lastSpokenRef.current) {
            window.speechSynthesis.speak(new SpeechSynthesisUtterance(instr))
            lastSpokenRef.current = instr
          }
        }

        renderMarkers(map, startPt, dbDropoffsRef.current, dbEndRef.current)

        if (isNavigatingRef.current) {
          const centre = usingFallbackRef.current ? startPt : currentGpsRef.current
          map.easeTo({ center: centre, zoom: 16, pitch: 50 })
          setStatusState(
            usingFallbackRef.current ? 'Weak signal — simulation active' : 'Live tracking connected',
            usingFallbackRef.current ? 'red' : 'green',
          )
        } else {
          const bounds = new mapboxgl.LngLatBounds()
          route.geometry.coordinates.forEach((c) => bounds.extend(c))
          map.fitBounds(bounds, { padding: 60 })
          setStatusState(`Route updated · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`, 'green')
        }
      } catch (err) {
        setStatusState('Network error — could not fetch route', 'red')
        console.error(err)
      }
    },
    [analyzeSafetySegments, getStartingLocation, renderMarkers, setStatusState, voiceOn],
  )

  const fetchBackendRoute = useCallback(async () => {
    try {
      const { res, json } = await apiFetch('/route')
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const route = json.data
      if (route.startPoint) dbStartRef.current = route.startPoint
      if (route.endPoint) dbEndRef.current = route.endPoint
      if (route.dropoffs) dbDropoffsRef.current = route.dropoffs
      setStatusState('Route data synced from server', 'green')
    } catch (err) {
      console.error(err)
      setStatusState('Offline fallback — using defaults', 'red')
    }
  }, [setStatusState])

  const syncAndCalculateRoute = useCallback(async () => {
    await fetchBackendRoute()
    calculateRoute(false)
  }, [calculateRoute, fetchBackendRoute])

  const stopNavigation = useCallback(() => {
    isNavigatingRef.current = false
    setIsNavigating(false)
    usingFallbackRef.current = false
    setNavButtons((b) => ({ ...b, showStop: false }))
    setStatusState('Navigation stopped', 'idle')
    lastSpokenRef.current = ''
    window.speechSynthesis.cancel()

    if (geoWatchRef.current) navigator.geolocation.clearWatch(geoWatchRef.current)
    if (routeIntervalRef.current) clearInterval(routeIntervalRef.current)
    if (liveMarkerRef.current) {
      liveMarkerRef.current.remove()
      liveMarkerRef.current = null
    }
    mapRef.current?.easeTo({ pitch: 0 })
  }, [setStatusState])

  const startNavigation = useCallback(() => {
    if (!navigator.geolocation) {
      alert('Geolocation not supported by your browser.')
      return
    }

    if (voiceOn) {
      window.speechSynthesis.speak(new SpeechSynthesisUtterance('Starting navigation to RestoForge.'))
    }

    isNavigatingRef.current = true
    setIsNavigating(true)
    setNavButtons((b) => ({ ...b, showStop: true }))
    setStatusState('Acquiring GPS signal…', 'indigo')

    const el = document.createElement('div')
    el.className = 'live-marker'
    liveMarkerRef.current = new mapboxgl.Marker(el).setLngLat(DEFAULT_CENTER).addTo(mapRef.current)

    geoWatchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        currentGpsRef.current = [pos.coords.longitude, pos.coords.latitude]
        if (usingFallbackRef.current) {
          liveMarkerRef.current?.setLngLat([57.478, -20.158])
        } else {
          liveMarkerRef.current?.setLngLat(currentGpsRef.current)
          if (isNavigatingRef.current) mapRef.current?.panTo(currentGpsRef.current)
        }
      },
      (err) => {
        setStatusState('GPS lost — using mock position', 'red')
        console.error(err)
      },
      { enableHighAccuracy: true, maximumAge: 0 },
    )

    routeIntervalRef.current = setInterval(() => syncAndCalculateRoute(), 300000)
    syncAndCalculateRoute()
  }, [setStatusState, syncAndCalculateRoute, voiceOn])

  useEffect(() => {
    if (!MAPBOX_TOKEN) {
      setStatusState('Mapbox token missing — set VITE_MAPBOX_TOKEN', 'red')
      return
    }

    const container = mapContainerRef.current
    if (!container) return

    mapboxgl.accessToken = MAPBOX_TOKEN
    const map = new mapboxgl.Map({
      container,
      style: mapStyle,
      center: DEFAULT_CENTER,
      zoom: 12,
    })

    map.addControl(new mapboxgl.NavigationControl({ showCompass: true }), 'bottom-right')
    map.addControl(new mapboxgl.ScaleControl({ maxWidth: 120, unit: 'metric' }), 'bottom-left')

    const resizeMap = () => {
      if (mapRef.current) map.resize()
    }

    const resizeObserver = new ResizeObserver(resizeMap)
    resizeObserver.observe(container)

    map.on('load', () => {
      mapLoadedRef.current = true
      setMapReady(true)
      setNavButtons({ canCalc: true, canStart: true, showStop: false })
      setStatusState('Map ready. Connecting to backend…', 'indigo')
      initializeCustomLayers(map)
      fetchBackendRoute()
      requestAnimationFrame(resizeMap)
    })

    map.on('style.load', () => {
      if (mapLoadedRef.current) {
        initializeCustomLayers(map)
        if (hasRouteRef.current) calculateRoute(false)
      }
    })

    mapRef.current = map
    requestAnimationFrame(resizeMap)

    return () => {
      resizeObserver.disconnect()
      if (geoWatchRef.current) navigator.geolocation.clearWatch(geoWatchRef.current)
      if (routeIntervalRef.current) clearInterval(routeIntervalRef.current)
      mapLoadedRef.current = false
      map.remove()
      mapRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapLoadedRef.current) return
    map.setStyle(mapStyle)
  }, [mapStyle])

  return (
    <div className="relative min-h-0 flex-1 overflow-hidden">
      <div ref={mapContainerRef} className="absolute inset-0 h-full w-full" />

      {!panelOpen && (
        <button
          type="button"
          onClick={() => setPanelOpen(true)}
          className="absolute left-4 top-4 z-20 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-lg"
          aria-label="Open navigation panel"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
            <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          Navigator
        </button>
      )}

      <div
        className={`absolute left-4 top-4 z-10 flex max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-[340px] flex-col overflow-hidden rounded-[14px] border border-slate-200 bg-white shadow-[0_8px_32px_rgba(0,0,0,.18)] transition-all duration-300 md:w-[340px] ${
          panelOpen ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-4 opacity-0 max-md:-translate-y-[120%]'
        }`}
      >
        <div className="flex shrink-0 items-center gap-2.5 border-b border-slate-200 px-5 py-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10">
            <svg viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" className="h-4 w-4">
              <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-bold tracking-tight">Dynamic Navigator</div>
            <div className="text-[11px] text-slate-500">Live routing to RestoForge</div>
          </div>
          <button
            type="button"
            onClick={() => setPanelOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 md:hidden"
            aria-label="Collapse panel"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
              <polyline points="18 15 12 9 6 15" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => setPanelOpen((v) => !v)}
            className="hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 md:block"
            aria-label={panelOpen ? 'Collapse panel' : 'Expand panel'}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`h-5 w-5 transition-transform ${panelOpen ? '' : 'rotate-180'}`}>
              <polyline points="18 15 12 9 6 15" />
            </svg>
          </button>
        </div>

        {panelOpen && (
          <div className="flex-1 overflow-y-auto px-5 py-4">
            <div className="mb-3.5 grid grid-cols-2 gap-2 rounded-[10px] border border-slate-200 bg-slate-50 p-3">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Distance</div>
                <div className="font-mono text-[15px] font-medium">{distance}</div>
              </div>
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Est. Time</div>
                <div className="font-mono text-[15px] font-medium">{duration}</div>
              </div>
            </div>

            <div className="mb-3.5 flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-500">
              <div className={`h-2 w-2 shrink-0 rounded-full ${statusDotClass(status.type)}`} />
              {status.msg}
            </div>

            <div className="mb-4 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <span className="text-xs font-medium text-slate-500">Map Theme</span>
              <select
                value={mapStyle}
                onChange={(e) => setMapStyle(e.target.value)}
                className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs outline-none focus:border-accent focus:ring-2 focus:ring-indigo-500/25"
              >
                {MAP_STYLES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={!navButtons.canCalc || !mapReady}
              onClick={syncAndCalculateRoute}
              className="mb-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-accent py-2.5 text-[13px] font-semibold text-white shadow-[0_2px_10px_rgba(99,102,241,.30)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Generate Route
            </button>

            <div className="mb-3.5 flex gap-2">
              {!navButtons.showStop ? (
                <button
                  type="button"
                  disabled={!navButtons.canStart || isNavigating}
                  onClick={startNavigation}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-green-200 bg-green-100 py-2 text-[13px] font-semibold text-green-800 disabled:opacity-45"
                >
                  Start Driving
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopNavigation}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-100 py-2 text-[13px] font-semibold text-red-900"
                >
                  Stop
                </button>
              )}
            </div>

            <label className="mb-3.5 flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <input type="checkbox" checked={voiceOn} onChange={(e) => setVoiceOn(e.target.checked)} className="accent-accent" />
              <span className="text-xs font-medium">🔊 Voice guidance enabled</span>
            </label>

            {unsafeRoute && (
              <div className="mb-2.5 flex items-center gap-2 rounded-lg border border-red-300/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-900">
                Route intersects accident-prone zones (red segments)
              </div>
            )}
            {safeRoute && (
              <div className="mb-2.5 flex items-center gap-2 rounded-lg border border-green-300/30 bg-green-500/10 px-3 py-2 text-xs font-semibold text-green-900">
                Route is clear — no hazards detected
              </div>
            )}

            <div className="mt-1 border-t border-slate-200 pt-3.5">
              <div className="mb-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">Turn-by-Turn Directions</div>
              <ul className="flex flex-col gap-0.5">
                {directions.map((d, i) => (
                  <li key={i} className="rounded-lg px-2.5 py-1.5 text-xs leading-snug hover:bg-slate-50 before:mr-2 before:font-bold before:text-accent before:content-['↱']">
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
