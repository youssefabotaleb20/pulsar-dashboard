import { CUSTOMERS } from '../data'
import { money } from '../lib/format'

const STATUS = {
  active: { label: 'Active', style: 'text-good', icon: <circle cx="6" cy="6" r="4.5" fill="currentColor" /> },
  trial: { label: 'Trial', style: 'text-blue', icon: <path d="M6 1.5a4.5 4.5 0 010 9z" fill="currentColor" stroke="none" /> },
  cancelled: { label: 'Cancelled', style: 'text-lost', icon: <path d="M2.5 2.5l7 7m0-7l-7 7" stroke="currentColor" strokeWidth="2" /> },
}

function Usage({ use }) {
  const top = Math.max(...use)
  const points = use.map((u, i) => `${(i / (use.length - 1)) * 96 + 2},${22 - (u / top) * 18}`)
  return (
    <svg viewBox="0 0 104 26" className="h-7 w-28 overflow-visible" aria-hidden="true">
      <polyline points={points.join(' ')} fill="none" stroke="#16233b" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="98" cy={points.at(-1).split(',')[1]} r="3" fill="#16233b" />
    </svg>
  )
}

export default function CustomerTable() {
  return (
    <div className="min-w-0">
      <h2 className="section-title">Customers to watch</h2>
      <table className="mt-5 w-full text-left">
        <thead className="text-[0.9rem] text-soft">
          <tr>
            <th scope="col" className="py-2 pr-3 font-medium">Customer</th>
            <th scope="col" className="hidden py-2 pr-3 font-medium sm:table-cell">Use, last 12 weeks</th>
            <th scope="col" className="py-2 pr-3 font-medium">Status</th>
            <th scope="col" className="py-2 text-right font-medium">Monthly</th>
          </tr>
        </thead>
        <tbody>
          {CUSTOMERS.map((c) => {
            const status = STATUS[c.status]
            return (
              <tr key={c.name} className="border-t border-rule">
                <th scope="row" className="py-3 pr-3 font-semibold">{c.name}<span className="block text-[0.9rem] font-normal text-soft">{c.plan}</span></th>
                <td className="hidden py-3 pr-3 sm:table-cell"><Usage use={c.use} /></td>
                <td className="py-3 pr-3">
                  <span className={`inline-flex items-center gap-2 font-medium ${status.style}`}>
                    <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" aria-hidden="true">
                      {c.status === 'trial' && <circle cx="6" cy="6" r="4.5" strokeWidth="1.5" />}
                      {status.icon}
                    </svg>
                    {status.label}
                  </span>
                </td>
                <td className="py-3 text-right font-semibold">{money(c.mrr)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
