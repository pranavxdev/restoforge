import { LogoIcon } from './LogoIcon'

const FEATURES = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[15px] h-[15px] stroke-[#a5b4fc]">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M9 17V9h4a3 3 0 0 1 0 6H9" />
      </svg>
    ),
    text: 'Live parking availability & reservations',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[15px] h-[15px] stroke-[#a5b4fc]">
        <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
    text: 'Dynamic maps for routing & navigation',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[15px] h-[15px] stroke-[#a5b4fc]">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    text: 'Variety of food available',
  },
]

export default function BrandPanel({
  headline,
  description,
  features = FEATURES,
}) {
  return (
    <div className="relative flex flex-1 flex-col justify-center overflow-hidden bg-sidebar p-9 md:p-14 lg:p-[60px_56px]">
      <div
        className="pointer-events-none absolute left-[40%] top-[30%] h-[500px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: 'radial-gradient(ellipse, rgba(99,102,241,.14) 0%, transparent 70%)' }}
      />
      <div
        className="pointer-events-none absolute -bottom-10 -right-10 h-80 w-80 rounded-full opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.03) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />

      <div className="relative mb-0 flex items-center gap-3.5 md:mb-[52px]">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[11px] bg-accent shadow-[0_0_20px_rgba(99,102,241,.30)]">
          <LogoIcon className="h-[22px] w-[22px]" />
        </div>
        <div>
          <div className="text-lg font-bold tracking-tight text-slate-100">RestoForge</div>
          <div className="mt-0.5 text-[10px] font-medium uppercase tracking-[.7px] text-slate-600">
            Management Platform
          </div>
        </div>
      </div>

      <h1 className="relative mb-4 hidden font-display text-[28px] font-bold leading-tight tracking-tight text-slate-100 md:block md:text-[clamp(30px,3.5vw,46px)] [&_em]:text-[#a5b4fc]">
        {headline}
      </h1>

      {description && (
        <p className="relative mb-11 hidden max-w-[380px] text-[15px] leading-relaxed text-slate-500 md:block">
          {description}
        </p>
      )}

      <div className="relative hidden flex-col gap-3 md:flex">
        {features.map((f) => (
          <div key={f.text} className="flex items-center gap-3 text-[13.5px] text-slate-400">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-indigo-500/20 bg-indigo-500/10">
              {f.icon}
            </div>
            {f.text}
          </div>
        ))}
      </div>
    </div>
  )
}
