import { useMemo, useState } from 'react'
import { Line } from 'react-chartjs-2'
import { chartOptions } from './chartSetup'
import DataTable from './DataTable'
import { useSeen, useTween } from '../lib/hooks'
import { C } from '../lib/theme'
import * as format from '../lib/format'

function Metric({ metric, selected, onSelect }) {
  const shown = useTween(metric.value)
  return (
    <button
      onClick={onSelect}
      aria-pressed={selected}
      className={`group relative text-left px-4 pt-4 pb-4 transition-colors ${selected ? 'bg-sheet' : 'hover:bg-sheet/50'}`}
    >
      <span className={`absolute inset-x-0 top-0 h-[3px] bg-pen origin-left transition-transform duration-500 ${selected ? 'scale-x-100' : 'scale-x-0'}`} />
      <span className="block text-[0.95rem] text-soft">{metric.label}</span>
      <span className="mt-1 block text-[1.6rem] xl:text-[1.85rem] font-semibold leading-tight tracking-tight">{format[metric.format](shown)}</span>
      {metric.delta === 0 ? (
        <span className="mt-1 block text-[0.9rem] text-soft">No change</span>
      ) : (
        <span className={`mt-1 flex items-center gap-1.5 text-[0.9rem] font-medium ${metric.good ? 'text-good' : 'text-lost'}`}>
          <svg viewBox="0 0 10 10" className={`w-2.5 ${metric.delta < 0 ? 'rotate-180' : ''}`} aria-hidden="true"><path d="M5 1l4.5 8h-9z" fill="currentColor" /></svg>
          <span className="sr-only">{metric.delta > 0 ? 'up' : 'down'} </span>{metric.deltaText}
        </span>
      )}
    </button>
  )
}

export default function Trends({ data }) {
  const [id, setId] = useState('revenue')
  const [ref, seen] = useSeen()
  const metric = data.metrics.find((m) => m.id === id)
  const dates = data.buckets.map((b) => b.date)
  const read = format[metric.format]
  const readPoint = id === 'signups' ? format.oneDecimal : read
  const when = (i) => (data.weekly ? `Week of ${format.dayMonth(dates[i])}` : format.shortDay(dates[i]))
  const rangeName = data.length === 365 ? '12 months' : `${data.length} days`

  const chart = useMemo(() => ({
    labels: dates.map(format.dayMonth),
    datasets: [
      {
        label: 'this period', data: metric.series, keyColor: C.pen,
        borderColor: C.pen, borderWidth: 2.25, tension: 0.25,
        pointRadius: metric.series.map((_, i) => (i === metric.series.length - 1 ? 5 : 0)),
        pointBackgroundColor: C.pen, pointBorderColor: C.sheet, pointBorderWidth: 2, pointHoverRadius: 5, clip: 8,
      },
      {
        label: `in the ${rangeName} before`, data: metric.earlier, keyColor: C.pencil,
        borderColor: C.pencil, borderWidth: 1.5, tension: 0.25, pointRadius: 0, pointHoverRadius: 4, pointBackgroundColor: C.pencil,
      },
    ],
  }), [data, id])

  const options = useMemo(() => chartOptions({
    title: when,
    read: readPoint,
    tick: (v) => (metric.format === 'money' ? `$${format.compact(v)}` : metric.format === 'num' ? format.compact(v) : read(v)),
  }), [data, id])

  return (
    <section id="trends" className="pt-16 sm:pt-20">
      <h2 className="section-title">How the last {rangeName} compare with the {rangeName} before</h2>
      <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {data.metrics.map((m) => <Metric key={m.id} metric={m} selected={m.id === id} onSelect={() => setId(m.id)} />)}
      </div>
      <div className="bg-sheet px-3 py-5 sm:p-7">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 px-1">
          <h3 className="font-semibold">{metric.chart}{data.weekly && ', by week'}</h3>
          <ul className="flex gap-6 text-[0.9rem] text-soft">
            <li className="flex items-center gap-2"><span className="h-[3px] w-5 bg-pen" />This period</li>
            <li className="flex items-center gap-2"><span className="h-[2px] w-5 bg-[#8a9c93]" />{rangeName} before</li>
          </ul>
        </div>
        <div ref={ref} className="h-[260px] sm:h-[340px]">
          {seen && <Line data={chart} options={options} role="img" aria-label={`${metric.chart}. ${read(metric.value)}, ${metric.delta === 0 ? 'no change' : `${metric.delta > 0 ? 'up' : 'down'} ${metric.deltaText}`} on the ${rangeName} before.`} />}
        </div>
      </div>
      <DataTable
        caption={metric.chart}
        head={['Date', 'This period', `${rangeName} before`]}
        rows={dates.map((_, i) => [when(i), readPoint(metric.series[i]), metric.earlier[i] === undefined ? '' : readPoint(metric.earlier[i])])}
      />
    </section>
  )
}
