import { useEffect, useRef, useState } from 'react'
import { SAMPLES, onlineAt } from '../data'
import { C, FONT } from '../lib/theme'
import { reducedMotion, useTween } from '../lib/hooks'
import { clock, dayMonth, longDay, num, shortDay } from '../lib/format'

const easeOut = (t) => 1 - (1 - t) ** 3
const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
const hoursNow = () => {
  const d = new Date()
  return d.getHours() + d.getMinutes() / 60
}

/** Where everything sits on the sheet, for the current size and number of traces. */
function layout(width, height, traces) {
  const left = width < 500 ? 46 : 60
  const right = 10
  const bottom = 34
  const rows = traces.length
  const roomy = height - bottom - 16
  const rise = clamp(roomy / rows + 50, 60, 120)
  const step = (roomy - rise) / (rows - 1)
  const peak = Math.max(...traces.map((t) => Math.max(...t.trace)))
  return {
    width, height, left, step, rise, peak,
    plot: width - left - right,
    x(h) { return left + (h / 24) * this.plot },
    y(row) { return 16 + rise + row * step },
    lift(people) { return (people / peak) * rise },
  }
}

function tracePath(ctx, L, row, trace, scale, until = SAMPLES - 1) {
  const base = L.y(row)
  ctx.beginPath()
  for (let i = 0; i <= until; i++) {
    const x = L.x(i / 4)
    const y = base - L.lift(trace[i]) * scale
    if (i) ctx.lineTo(x, y)
    else ctx.moveTo(x, y)
  }
}

/** Paper, axis and every finished trace. `rise` runs from 0 (flat) to 1. */
function drawHistory(ctx, L, traces, rise) {
  ctx.fillStyle = C.sheet
  ctx.fillRect(0, 0, L.width, L.height)

  ctx.lineWidth = 1
  ctx.font = `500 12px ${FONT}`
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  const every = L.plot < 420 ? 6 : 3
  for (let h = 0; h <= 24; h++) {
    const x = Math.round(L.x(h)) + 0.5
    ctx.strokeStyle = h % every ? '#e9f1e7' : '#d3e0d2'
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, L.height - 30)
    ctx.stroke()
    if (h % every === 0 && h < 24) {
      ctx.fillStyle = C.soft
      ctx.fillText(clock(h), Math.max(x, L.left + 4), L.height - 14)
    }
  }

  const last = traces.length - 1
  const labelEvery = Math.max(1, Math.ceil(46 / L.step))
  ctx.lineJoin = 'round'
  for (let row = 0; row < last; row++) {
    // The traces rise from the back of the sheet to the front.
    const t = clamp((rise * 1.6 - (row / last) * 0.6), 0, 1)
    tracePath(ctx, L, row, traces[row].trace, easeOut(t))
    ctx.lineTo(L.x(24), L.y(row) + 1)
    ctx.lineTo(L.x(0), L.y(row) + 1)
    ctx.fillStyle = C.sheet
    ctx.fill()
    tracePath(ctx, L, row, traces[row].trace, easeOut(t))
    ctx.strokeStyle = C.ink
    ctx.lineWidth = L.step < 7 ? 0.9 : 1.25
    ctx.stroke()
    if ((last - row) % labelEvery === 0 && (last - row) * L.step > 18) {
      ctx.fillStyle = C.soft
      ctx.textAlign = 'right'
      ctx.fillText(dayMonth(traces[row].date), L.left - 8, L.y(row) - 3)
    }
  }
}

/** Today's trace in red, up to the current minute, and the pen that draws it. */
function drawToday(ctx, L, row, trace, now, live, sweep) {
  const until = Math.floor(now * 4 * sweep)
  const end = L.x(now * sweep)
  const people = sweep < 1 ? trace[until] : live
  const y = L.y(row) - L.lift(people)

  tracePath(ctx, L, row, trace, 1, until)
  ctx.lineTo(end, y)
  ctx.lineTo(end, L.y(row) + 1)
  ctx.lineTo(L.x(0), L.y(row) + 1)
  ctx.fillStyle = C.sheet
  ctx.fill()

  tracePath(ctx, L, row, trace, 1, until)
  ctx.lineTo(end, y)
  ctx.strokeStyle = C.pen
  ctx.lineWidth = 2.25
  ctx.lineJoin = 'round'
  ctx.stroke()

  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  ctx.font = `700 12px ${FONT}`
  ctx.fillStyle = C.pen
  ctx.fillText('Today', L.left - 8, L.y(row) - 3)

  ctx.beginPath()
  ctx.arc(end, y, 5, 0, 7)
  ctx.fill()
  ctx.lineWidth = 2
  ctx.strokeStyle = C.sheet
  ctx.stroke()
}

function drawPicked(ctx, L, traces, pick) {
  const { trace, today } = traces[pick.row]
  if (!today) {
    tracePath(ctx, L, pick.row, trace, 1)
    ctx.strokeStyle = C.blue
    ctx.lineWidth = 2.5
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.arc(L.x(pick.hour), L.y(pick.row) - L.lift(trace[pick.hour * 4]), 5, 0, 7)
  ctx.fillStyle = today ? C.pen : C.blue
  ctx.fill()
  ctx.lineWidth = 2
  ctx.strokeStyle = C.sheet
  ctx.stroke()
}

const describe = (item) =>
  item.today ? 'Today' : item.week ? `Average day, week of ${dayMonth(item.date)}` : shortDay(item.date)

export default function PulseRecord({ data, waiting }) {
  const { traces, busiest } = data
  const box = useRef(null)
  const canvas = useRef(null)
  const view = useRef({})
  const [size, setSize] = useState(null)
  const [pick, setPick] = useState(null)
  const [online, setOnline] = useState(() => Math.round(onlineAt(new Date())))
  const shown = useTween(online, 900)

  useEffect(() => {
    const watcher = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ width: Math.round(width), height: Math.round(height) })
    })
    watcher.observe(box.current)
    return () => watcher.disconnect()
  }, [])

  // A small wander around the simulated level, so the pen keeps moving.
  useEffect(() => {
    if (reducedMotion()) return
    const timer = setInterval(() => {
      if (!document.hidden) setOnline(Math.round(onlineAt(new Date()) * (1 + (Math.random() - 0.5) * 0.09)))
    }, 2600)
    return () => clearInterval(timer)
  }, [])

  // The finished traces are drawn once to their own layer; the pen is redrawn over it.
  const paint = () => {
    const v = view.current
    if (!v.L) return
    const ctx = canvas.current.getContext('2d')
    const row = v.traces.length - 1
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.drawImage(v.layer, 0, 0)
    ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0)
    drawToday(ctx, v.L, row, v.traces[row].trace, Math.max(hoursNow(), 0.02), v.live, easeOut(v.sweep))
    if (v.pick) drawPicked(ctx, v.L, v.traces, v.pick)
  }

  useEffect(() => {
    if (!size?.width) return
    const v = view.current
    const newData = v.traces !== traces || v.sweep === 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const layer = document.createElement('canvas')
    for (const c of [layer, canvas.current]) {
      c.width = size.width * dpr
      c.height = size.height * dpr
    }
    const ctx = layer.getContext('2d')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    Object.assign(v, { L: layout(size.width, size.height, traces), traces, layer, dpr })

    let frame
    let stopped = false
    const settle = (t) => {
      v.sweep = waiting ? 0 : clamp((t - 0.35) / 0.65, 0, 1)
      drawHistory(ctx, v.L, traces, waiting ? 0 : t)
      paint()
    }
    if (waiting || !newData || reducedMotion()) settle(1)
    else {
      const start = performance.now()
      const tick = (now) => {
        const t = clamp((now - start) / 1700, 0, 1)
        settle(t)
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }
    // Canvas text does not wait for the web font, so draw again when it arrives.
    document.fonts.load(`500 12px ${FONT}`).then(() => {
      if (!stopped && v.sweep === 1) settle(1)
    })
    return () => { stopped = true; cancelAnimationFrame(frame) }
  }, [size, traces, waiting])

  useEffect(() => { setPick(null) }, [traces])
  useEffect(() => {
    view.current.live = shown
    view.current.pick = pick && pick.row < traces.length ? pick : null
    paint()
  }, [shown, pick])

  const limit = (row, h) => ({
    row,
    hour: clamp(h, 0, traces[row].today ? Math.floor(hoursNow()) : 24),
  })

  const onPointer = (e) => {
    const { L } = view.current
    if (!L) return
    const at = canvas.current.getBoundingClientRect()
    const h = clamp(Math.round(((e.clientX - at.left - L.left) / L.plot) * 24), 0, 24)
    const y = e.clientY - at.top
    // Traces overlap, so take the one whose line is closest to the pointer at this hour.
    let row = 0
    let nearest = Infinity
    traces.forEach((t, i) => {
      if (t.today && h > hoursNow()) return
      const gap = Math.abs(L.y(i) - L.lift(t.trace[h * 4]) - y)
      if (gap <= nearest) { nearest = gap; row = i }
    })
    setPick((p) => (p && p.row === row && p.hour === h ? p : limit(row, h)))
  }

  const onKey = (e) => {
    const move = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key]
    if (e.key === 'Escape') setPick(null)
    if (!move) return
    e.preventDefault()
    const from = pick ?? { row: traces.length - 1, hour: Math.floor(hoursNow()) }
    setPick(limit(clamp(from.row + move[0], 0, traces.length - 1), from.hour + move[1]))
  }

  const picked = pick && traces[pick.row]
  const L = view.current.L
  const people = picked && Math.round(picked.trace[pick.hour * 4])

  return (
    <section id="live" className="grid gap-x-12 gap-y-8 pt-8 sm:pt-12 lg:grid-cols-[minmax(260px,4fr)_9fr]">
      <div className="lg:pt-6">
        <h1 className="font-semibold leading-none">
          <span className="block text-[clamp(4.5rem,9vw,7.5rem)] text-pen" style={{ fontStretch: '100%', letterSpacing: '-0.04em' }}>{num(shown)}</span>
          <span className="mt-3 block text-2xl sm:text-[1.75rem] leading-tight">people online now</span>
        </h1>
        <p className="mt-6 max-w-[38ch] text-[1.05rem] leading-relaxed text-soft">
          The busiest moment in this range was {longDay(busiest.date)} at {clock(busiest.hour)}, with {num(busiest.people)} people online.
        </p>
        <p className="mt-4 max-w-[38ch] text-[1.05rem] leading-relaxed text-soft">
          {traces[0].week
            ? 'Each line is the average day of one week, midnight to midnight.'
            : 'Each line is one day, midnight to midnight.'}{' '}
          The oldest is at the back, and the red pen is drawing today.
        </p>
      </div>

      <div className="paper relative h-[440px] sm:h-[600px]">
        <div ref={box} className="relative h-full">
          <canvas
            ref={canvas}
            tabIndex={0}
            role="img"
            aria-label="People online by hour, one line per day. Use the arrow keys to read a day and hour."
            className="absolute inset-0 h-full w-full touch-pan-y cursor-crosshair"
            onPointerMove={onPointer}
            onPointerDown={onPointer}
            onPointerLeave={() => setPick(null)}
            onBlur={() => setPick(null)}
            onKeyDown={onKey}
          />
          {picked && L && (
            <div
              className="pointer-events-none absolute z-10 bg-ink text-sheet px-3 py-2 text-sm leading-snug whitespace-nowrap"
              style={{
                left: clamp(L.x(pick.hour), 100, L.width - 100),
                top: Math.max(L.y(pick.row) - L.lift(people) - 14, 56),
                transform: 'translate(-50%, -100%)',
              }}
            >
              <strong className="block text-base">{num(people)} online</strong>
              {describe(picked)}, {clock(pick.hour % 24)}
            </div>
          )}
          <p className="sr-only" aria-live="polite">
            {picked && `${describe(picked)}, ${clock(pick.hour % 24)}: ${num(people)} online`}
          </p>
        </div>
      </div>
    </section>
  )
}
