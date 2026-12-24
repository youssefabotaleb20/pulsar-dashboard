import { ACTIVITY } from '../data'

// Marks a pen would make in the margin: a rise, a drop, a tick.
const MARK = {
  up: { d: 'M1 15h7l4-12 4 12h7', color: '#1c6b45' },
  down: { d: 'M1 5h7l4 12 4-12h7', color: '#a8380a' },
  note: { d: 'M1 10h8l3-4 3 4h8', color: '#4a5a5e' },
}

export default function ActivityFeed() {
  return (
    <div className="min-w-0">
      <h2 className="section-title">Recent activity</h2>
      <ol className="mt-5">
        {ACTIVITY.map((a) => (
          <li key={a.who} className="flex items-start gap-4 border-t border-rule py-3">
            <svg viewBox="0 0 24 20" className="mt-1 w-6 shrink-0" fill="none" stroke={MARK[a.kind].color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
              <path d={MARK[a.kind].d} />
            </svg>
            <p className="leading-snug"><strong className="font-semibold">{a.who}</strong> {a.did}<span className="block text-[0.9rem] text-soft">{a.when}</span></p>
          </li>
        ))}
      </ol>
    </div>
  )
}
