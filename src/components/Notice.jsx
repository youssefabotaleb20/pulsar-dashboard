import { useEffect, useRef } from 'react'

const KEY = 'pulsar-notice-seen'

export const PORTFOLIO = 'https://youssefabotaleb20.github.io/Portfolio/'

// Storage can be blocked by the browser; the notice then simply shows each time.
export function noticeSeen() {
  try { return sessionStorage.getItem(KEY) === '1' } catch { return false }
}

export default function Notice({ onClose }) {
  const dialog = useRef(null)
  useEffect(() => {
    const el = dialog.current
    if (!el.open) el.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = '' }
  }, [])

  const close = () => {
    try { sessionStorage.setItem(KEY, '1') } catch { /* see above */ }
    onClose()
  }

  return (
    <dialog
      ref={dialog}
      onClose={close}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
      aria-labelledby="notice-title"
      className="paper m-auto w-[min(34rem,calc(100vw-2rem))] p-0 text-ink"
    >
      <div className="px-6 py-8 sm:px-12 sm:py-11">
        <h2 id="notice-title" className="text-[1.75rem] font-semibold leading-tight">This is a portfolio project</h2>
        <p className="mt-4 leading-relaxed text-soft">
          Pulsar is not a real product. Youssef Abotaleb designed and built it to show interface design, data visualisation and React work.
        </p>
        <p className="mt-3 leading-relaxed text-soft">
          Every customer, person and number here is simulated in your browser.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <button autoFocus onClick={() => dialog.current.close()} className="button flex-1 whitespace-nowrap bg-ink text-sheet hover:bg-blue-deep">Explore the dashboard</button>
          <a href={PORTFOLIO} target="_blank" rel="noopener noreferrer" className="button flex-1 whitespace-nowrap border-2 border-ink hover:bg-page">View my portfolio</a>
        </div>
      </div>
    </dialog>
  )
}
