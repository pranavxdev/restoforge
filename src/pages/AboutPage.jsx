import { Link } from 'react-router-dom'
import PublicNavbar from '../components/PublicNavbar'
import { LogoIcon } from '../components/LogoIcon'

export default function AboutPage() {
  const sendEmail = (e) => {
    e.preventDefault()
    const name = document.getElementById('contactName')?.value?.trim()
    const email = document.getElementById('contactEmail')?.value?.trim()
    const subject = document.getElementById('contactSubject')?.value?.trim()
    const msg = document.getElementById('contactMsg')?.value?.trim()
    if (!name || !email || !msg) {
      alert('Please fill in your name, email, and message before sending.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      alert('Please enter a valid email address.')
      return
    }
    const body = `Name: ${name}\nEmail: ${email}\n\n${msg}`
    window.location.href = `mailto:hasan.paraouty@umail.uom.ac.mu?subject=${encodeURIComponent(subject || 'Message from website')}&body=${encodeURIComponent(body)}`
  }

  return (
    <div className="min-h-screen bg-content">
      <PublicNavbar />

      <section className="relative overflow-hidden bg-sidebar px-6 py-16 text-center md:px-10 md:py-20">
        <div className="pointer-events-none absolute left-1/2 top-[40%] h-[400px] w-[700px] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(ellipse,rgba(99,102,241,.18)_0%,transparent_70%)]" />
        <div className="relative mx-auto max-w-3xl">
          <span className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/15 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-indigo-300">
            Est. 2018 · Port Louis, Mauritius
          </span>
          <h1 className="font-display text-4xl font-extrabold leading-tight text-slate-100 md:text-6xl">
            Where every meal
            <br />
            becomes <em className="text-indigo-300">a memory</em>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-slate-400">
            RestoForge is a contemporary dining experience rooted in the flavours of the Indian Ocean — bold, warm, and crafted with intention.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <a href="#contact" className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-white shadow-lg no-underline">
              Get in Touch
            </a>
            <Link to="/parking" className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-6 py-3 text-sm font-medium text-slate-400 no-underline hover:border-slate-500 hover:text-slate-300">
              View Parking
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-2 md:gap-16 md:px-10 md:py-24">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-accent">Our Story</p>
          <h2 className="font-display mb-4 text-3xl font-bold md:text-4xl">Forged in flavour, built for community</h2>
          <p className="mb-4 text-[15px] leading-relaxed text-slate-600">
            RestoForge opened its doors in 2018 with a single conviction: that great food is inseparable from great company.
          </p>
          <p className="text-[15px] leading-relaxed text-slate-600">
            Six years on, RestoForge has evolved from a 40-cover neighbourhood spot into a landmark dining destination.
          </p>
        </div>
        <div className="flex flex-col gap-4">
          {[
            ['6+', 'Years in Port Louis'],
            ['120+', 'Covers served nightly'],
            ['18', 'Local producers & suppliers'],
            ['4.8', 'Average guest rating'],
          ].map(([num, label]) => (
            <div key={label} className="flex items-start gap-4 rounded-[14px] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="font-mono text-3xl font-medium tracking-tight">{num}</div>
              <div className="pt-1 text-xs font-medium text-slate-500">{label}</div>
            </div>
          ))}
        </div>
      </div>

      <hr className="mx-6 border-slate-200 md:mx-10" />

      <div className="mx-auto max-w-6xl px-6 py-16 md:px-10 md:py-24">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-accent">What we stand for</p>
        <h2 className="font-display mb-12 text-3xl font-bold md:text-4xl">Three things we never compromise on</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ['Honest Ingredients', 'Every dish starts with knowing where its ingredients come from.'],
            ['Warmth at Every Table', 'Hospitality is not a department — it is a disposition.'],
            ['Constant Craft', 'The menu changes with the seasons. The team trains continuously.'],
          ].map(([title, desc]) => (
            <div key={title} className="rounded-[14px] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-accent">✦</div>
              <h3 className="mb-2 font-bold">{title}</h3>
              <p className="text-sm leading-relaxed text-slate-500">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      <section id="contact" className="relative overflow-hidden bg-sidebar px-6 py-16 md:px-10 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-indigo-300">Contact</p>
            <h2 className="font-display mb-4 text-3xl font-bold text-slate-100 md:text-4xl">Come find us, or drop us a line</h2>
            <div className="mt-8 space-y-4 text-sm text-slate-300">
              <p>14 Rue de la Corderie, Port Louis, Mauritius</p>
              <p><a href="mailto:hello@restoforge.mu" className="text-indigo-300 no-underline">hello@restoforge.mu</a></p>
              <p><a href="tel:+23052301234" className="text-indigo-300 no-underline">+230 5230 1234</a></p>
              <p>Tue – Sun · 12:00 – 14:30 & 18:30 – 22:30</p>
            </div>
          </div>
          <form className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm" onSubmit={sendEmail}>
            {[
              ['contactName', 'Your name', 'text', 'Jane Doe'],
              ['contactEmail', 'Your email', 'email', 'jane@example.com'],
              ['contactSubject', 'Subject', 'text', 'Table inquiry…'],
            ].map(([id, label, type, ph]) => (
              <div key={id} className="mb-4">
                <label htmlFor={id} className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</label>
                <input id={id} type={type} placeholder={ph} className="w-full rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-accent" />
              </div>
            ))}
            <div className="mb-4">
              <label htmlFor="contactMsg" className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Message</label>
              <textarea id="contactMsg" rows={4} placeholder="Tell us how we can help…" className="w-full resize-y rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-accent" />
            </div>
            <button type="submit" className="w-full rounded-lg bg-accent py-3 text-sm font-semibold text-white">Send Message</button>
          </form>
        </div>
      </section>

      <footer className="flex flex-col items-start justify-between gap-2 bg-[#080d16] px-6 py-7 md:flex-row md:items-center md:px-10">
        <Link to="/about" className="flex items-center gap-2.5 no-underline">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent">
            <LogoIcon className="h-3.5 w-3.5" />
          </div>
          <span className="text-sm font-bold text-slate-500">RestoForge</span>
        </Link>
        <span className="text-xs text-slate-700">© 2024 RestoForge. All rights reserved.</span>
      </footer>
    </div>
  )
}
