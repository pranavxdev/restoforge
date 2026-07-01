import { slotTailwindClass } from '../utils/parking'

export default function ParkingLot({ parking, restaurantLabel = '🍽 RestoForge', exitLabel = '🚗 Entry / Exit' }) {
  if (!parking?.length) return null

  const blockSize = 10
  const blockCount = Math.ceil(parking.length / blockSize)
  const colCount = Math.min(blockCount, 2)

  const blocks = []
  for (let b = 0; b < blockCount; b++) {
    const start = b * blockSize
    const chunk = parking.slice(start, start + blockSize)
    blocks.push(
      <div key={b} className="grid aspect-[5/1.45] grid-cols-5 grid-rows-2 overflow-hidden rounded-md shadow-[0_4px_16px_rgba(0,0,0,.2)]">
        {chunk.map((status, i) => {
          const num = start + i + 1
          const isBroken = slotTailwindClass(status) === 'slot-broken'
          return (
            <div
              key={num}
              className={`relative border border-white/25 transition-[filter] hover:brightness-110 ${slotTailwindClass(status)}`}
            >
              <span className={`absolute bottom-0.5 right-1 font-mono text-[9px] font-medium ${isBroken ? 'text-black/40' : 'text-white/85'}`}>
                {num}
              </span>
            </div>
          )
        })}
      </div>,
    )
  }

  return (
    <div className="flex flex-col items-center">
      <div className="mb-0 flex h-[72px] w-full max-w-[480px] items-center justify-center rounded-[10px] border-2 border-slate-300 bg-slate-200 text-[15px] font-bold uppercase tracking-wide text-slate-700 shadow-md">
        {restaurantLabel}
      </div>
      <div className="relative flex h-[52px] w-full items-center justify-center overflow-hidden bg-slate-500">
        <div className="absolute left-1/2 top-1/2 h-[3px] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-sm bg-[repeating-linear-gradient(to_right,#fcd34d_0px,#fcd34d_28px,transparent_28px,transparent_50px)]" />
        <span className="z-[1] rounded bg-black/25 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[1.5px] text-white/80">
          Drive Lane
        </span>
      </div>
      <div
        className="grid w-full gap-x-6 gap-y-[18px] bg-slate-500 px-0 py-7 md:gap-x-[60px]"
        style={{ gridTemplateColumns: `repeat(${colCount}, 1fr)` }}
      >
        {blocks}
      </div>
      <div className="relative flex h-[52px] w-full items-center justify-center overflow-hidden bg-slate-500">
        <div className="absolute left-1/2 top-1/2 h-[3px] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-sm bg-[repeating-linear-gradient(to_right,#fcd34d_0px,#fcd34d_28px,transparent_28px,transparent_50px)]" />
        <span className="z-[1] rounded bg-black/25 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[1.5px] text-white/80">
          Drive Lane
        </span>
      </div>
      <div className="mt-0 flex h-[72px] w-full max-w-[480px] items-center justify-center rounded-[10px] border-2 border-amber-300 bg-amber-100 text-[15px] font-bold uppercase tracking-wide text-amber-900 shadow-md">
        {exitLabel}
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2">
        {[
          ['#3fc46a', 'Available'],
          ['#ff5a4f', 'Occupied'],
          ['#f5b400', 'Reserved'],
        ].map(([color, label]) => (
          <div key={label} className="flex items-center gap-2 text-[13px] text-slate-500">
            <div className="h-3.5 w-3.5 rounded" style={{ background: color }} />
            {label}
          </div>
        ))}
        <div className="flex items-center gap-2 text-[13px] text-slate-500">
          <div className="h-3.5 w-3.5 rounded broken-swatch" />
          Sensor Fault
        </div>
      </div>
    </div>
  )
}

export function ParkingStatsBar({ stats }) {
  if (!stats) return null
  const chips = [
    { dot: 'bg-accent', label: 'Total', val: stats.total },
    { dot: 'bg-[#3fc46a]', label: 'Available', val: stats.available },
    { dot: 'bg-[#ff5a4f]', label: 'Occupied', val: stats.occupied },
    { dot: 'bg-[#f5b400]', label: 'Reserved', val: stats.reserved },
    { dot: 'broken-swatch', label: 'Sensor fault', val: stats.broken },
  ]

  return (
    <div className="mb-6 flex flex-wrap items-center gap-4 md:gap-5">
      {chips.map((c) => (
        <div key={c.label} className="flex items-center gap-2 rounded-[10px] border border-slate-200 bg-white px-4 py-2 shadow-sm">
          <div className={`h-2.5 w-2.5 rounded-full ${c.dot.startsWith('bg') ? c.dot : ''} ${c.dot === 'broken-swatch' ? 'broken-swatch' : ''}`} />
          <span className="text-xs text-slate-500">{c.label}</span>
          <span className="font-mono text-sm font-medium text-slate-900">{c.val}</span>
        </div>
      ))}
      <div className="ml-auto flex items-center gap-2 rounded-[10px] border border-slate-200 bg-white px-4 py-2 shadow-sm">
        <span className="text-xs text-slate-500">Occupancy</span>
        <span className="font-mono text-sm font-medium">{stats.pct}%</span>
      </div>
    </div>
  )
}
