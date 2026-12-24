import { useMemo } from 'react'
import { Bar } from 'react-chartjs-2'
import { chartOptions } from './chartSetup'
import DataTable from './DataTable'
import { useSeen } from '../lib/hooks'
import { C } from '../lib/theme'
import { dayMonth, num, shortDay } from '../lib/format'

export default function UserFlow({ data }) {
  const [ref, seen] = useSeen()
  const { buckets, totals, weekly } = data
  const when = (i) => (weekly ? `Week of ${dayMonth(buckets[i].date)}` : shortDay(buckets[i].date))

  const chart = useMemo(() => {
    const bar = { stack: 'users', maxBarThickness: 22, categoryPercentage: 0.8, barPercentage: 0.9 }
    return {
      labels: buckets.map((b) => dayMonth(b.date)),
      datasets: [
        { ...bar, label: 'joined', data: buckets.map((b) => b.signups), backgroundColor: C.blue, keyColor: C.blue, borderRadius: { topLeft: 3, topRight: 3 } },
        { ...bar, label: 'left', data: buckets.map((b) => -b.lost), backgroundColor: C.lost, keyColor: C.lost, borderSkipped: 'top', borderRadius: { bottomLeft: 3, bottomRight: 3 } },
      ],
    }
  }, [data])

  const options = useMemo(() => chartOptions({
    title: when,
    read: (v) => num(Math.abs(v)),
    tick: (v) => num(Math.abs(v)),
  }), [data])

  return (
    <div className="min-w-0">
      <h2 className="section-title">{num(totals.signups)} people joined and {num(totals.lost)} left</h2>
      <ul className="mt-3 flex gap-6 text-[0.95rem] text-soft">
        <li className="flex items-center gap-2"><span className="h-3 w-3 bg-blue" />Joined</li>
        <li className="flex items-center gap-2"><span className="h-3 w-3 bg-lost" />Left</li>
      </ul>
      <div ref={ref} className="mt-5 h-[260px] sm:h-[300px]">
        {seen && <Bar data={chart} options={options} role="img" aria-label={`People who joined and left, by ${weekly ? 'week' : 'day'}`} />}
      </div>
      <DataTable
        caption="People who joined and left"
        head={['Date', 'Joined', 'Left']}
        rows={buckets.map((b, i) => [when(i), num(b.signups), num(b.lost)])}
      />
    </div>
  )
}
