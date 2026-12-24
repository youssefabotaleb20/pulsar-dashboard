import { useSeen, useTween } from '../lib/hooks'
import { num } from '../lib/format'

function Source({ source, widest, seen }) {
  const share = useTween(source.share)
  const rounded = Math.abs(source.delta).toFixed(1)
  const moved = rounded === '0.0' ? 'No change' : `${source.delta > 0 ? 'Up' : 'Down'} ${rounded} pts`
  return (
    <li>
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-semibold">{source.name}</span>
        <span className="text-lg font-semibold">{share.toFixed(0)}%</span>
      </div>
      <div className="mt-1.5 h-3.5 overflow-hidden">
        <div className="grow h-full bg-blue" style={{ transform: `scaleX(${seen ? source.share / widest : 0})` }} />
      </div>
      <p className="mt-1.5 flex justify-between gap-4 text-[0.9rem] text-soft">
        <span>{num(source.count)} sessions</span>
        <span>{moved}</span>
      </p>
    </li>
  )
}

export default function TrafficSources({ data }) {
  const [ref, seen] = useSeen()
  const widest = Math.max(...data.sources.map((s) => s.share))
  return (
    <div ref={ref} className="min-w-0">
      <h2 className="section-title">Where sessions came from</h2>
      <ul className="mt-7 grid gap-6">
        {data.sources.map((s) => <Source key={s.name} source={s} widest={widest} seen={seen} />)}
      </ul>
    </div>
  )
}
