import { useEffect, useState } from 'react'
import { RANGES, toCsv } from '../data'

const SECTIONS = [
  ['live', 'Live'],
  ['trends', 'Trends'],
  ['users', 'Users'],
  ['plans', 'Plans'],
  ['customers', 'Customers'],
]

function useCurrentSection() {
  const [current, setCurrent] = useState('live')
  useEffect(() => {
    const update = () => {
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      const passed = SECTIONS.filter(([id]) => document.getElementById(id).getBoundingClientRect().top < window.innerHeight * 0.4)
      setCurrent(atEnd ? SECTIONS.at(-1)[0] : (passed.at(-1) ?? SECTIONS[0])[0])
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return current
}

function download(length) {
  const url = URL.createObjectURL(new Blob([toCsv(length)], { type: 'text/csv' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `pulsar-last-${length}-days.csv`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function Header({ length, setLength }) {
  const current = useCurrentSection()
  return (
    <header className="sticky top-0 z-30 bg-page border-b border-rule">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-8 py-2.5 flex flex-wrap items-center gap-x-8 gap-y-2">
        <a href="#live" className="flex items-center gap-2.5 min-h-[44px]">
          <svg viewBox="0 0 32 20" className="w-9" aria-hidden="true">
            <path d="M1 13h8l3-11 4 17 3-9 2 3h10" fill="none" stroke="#c92a2a" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
          <span className="text-xl font-bold" style={{ fontStretch: '120%' }}>Pulsar</span>
        </a>

        <nav aria-label="Sections" className="hidden lg:flex gap-1">
          {SECTIONS.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={current === id ? 'location' : undefined}
              className={`px-3 py-2.5 text-[0.95rem] transition-colors ${current === id ? 'font-semibold text-ink' : 'text-soft hover:text-ink'}`}
            >
              {label}
            </a>
          ))}
        </nav>

        <button onClick={() => download(length)} className="ml-auto sm:order-last sm:ml-0 min-h-[44px] text-[0.95rem] font-semibold underline decoration-rule decoration-2 underline-offset-4 hover:decoration-ink transition-colors">
          Export CSV
        </button>

        <fieldset className="w-full sm:w-auto sm:ml-auto flex bg-sheet rounded-full p-1">
          <legend className="sr-only">Date range</legend>
          {RANGES.map((r) => (
            <label key={r.days} className="flex-1 cursor-pointer">
              <input type="radio" name="range" className="peer sr-only" checked={length === r.days} onChange={() => setLength(r.days)} />
              <span className="flex items-center justify-center whitespace-nowrap rounded-full px-1.5 min-[400px]:px-3.5 min-h-[36px] text-[0.9rem] text-soft transition-colors hover:text-ink peer-checked:bg-ink peer-checked:text-sheet peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue">
                {r.label}
              </span>
            </label>
          ))}
        </fieldset>
      </div>
    </header>
  )
}
