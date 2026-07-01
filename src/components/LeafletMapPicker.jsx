import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const DEFAULT_CENTER = [-20.158, 57.478]
const DEFAULT_ZOOM = 12

const PIN_CONFIG = {
  start: { color: '#3fc46a', letter: 'S' },
  end: { color: '#ff5a4f', letter: 'E' },
  newDrop: { color: '#6366f1', letter: '+' },
}

function createPinIcon(color, letter) {
  return L.divIcon({
    className: '',
    html: `<div style="background:${color};width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:11px;font-family:Inter,sans-serif;box-shadow:0 2px 6px rgba(0,0,0,.35);border:2px solid #fff;">${letter}</div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  })
}

export default function LeafletMapPicker({ mapKey, coords, onCoordsChange, hasError }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markerRef = useRef(null)
  const onCoordsChangeRef = useRef(onCoordsChange)

  useEffect(() => {
    onCoordsChangeRef.current = onCoordsChange
  }, [onCoordsChange])

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, { zoomControl: true, attributionControl: true }).setView(
      DEFAULT_CENTER,
      DEFAULT_ZOOM,
    )

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map)

    const cfg = PIN_CONFIG[mapKey]

    const placeMarker = (latlng, panTo) => {
      onCoordsChangeRef.current({ lng: latlng.lng, lat: latlng.lat })
      if (markerRef.current) {
        markerRef.current.setLatLng(latlng)
      } else {
        markerRef.current = L.marker(latlng, {
          icon: createPinIcon(cfg.color, cfg.letter),
          draggable: true,
        }).addTo(map)
        markerRef.current.on('dragend', () => {
          const ll = markerRef.current.getLatLng()
          onCoordsChangeRef.current({ lng: ll.lng, lat: ll.lat })
        })
      }
      if (panTo) map.setView(latlng, 14)
    }

    map.on('click', (e) => placeMarker(e.latlng))

    mapRef.current = map
    mapRef.current._placeMarker = placeMarker

    setTimeout(() => map.invalidateSize(), 250)

    return () => {
      map.remove()
      mapRef.current = null
      markerRef.current = null
    }
  }, [mapKey])

  useEffect(() => {
    if (!mapRef.current?._placeMarker || coords.lng == null || coords.lat == null) return
    mapRef.current._placeMarker(L.latLng(coords.lat, coords.lng), false)
  }, [coords.lat, coords.lng])

  return (
    <div
      ref={containerRef}
      className={`h-[220px] w-full overflow-hidden rounded-xl border-2 ${hasError ? 'border-red-400' : 'border-slate-200'}`}
    />
  )
}

export function coordsFromArray(arr) {
  if (!arr || arr.length < 2) return { lng: null, lat: null }
  return { lng: arr[0], lat: arr[1] }
}

export function coordsToArray(coords) {
  if (coords.lng == null || coords.lat == null) return null
  return [parseFloat(coords.lng), parseFloat(coords.lat)]
}
