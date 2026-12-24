import { PLANS } from '../data'
import { useSeen } from '../lib/hooks'
import { money, num } from '../lib/format'

const FILL = {
  enterprise: 'bg-blue-deep text-sheet',
  pro: 'bg-blue-mid text-white',
  starter: 'bg-blue-pale text-ink',
}
const total = PLANS.reduce((sum, p) => sum + p.mrr, 0)
const share = (p) => (p.mrr / total) * 100

export default function Plans() {
  const [ref, seen] = useSeen()
  return (
    <section id="plans" ref={ref} className="pt-16 sm:pt-20">
      <h2 className="section-title">Enterprise brings in {share(PLANS[0]).toFixed(0)}% of revenue from {PLANS[0].accounts} accounts</h2>
      <div className="mt-6 flex gap-[2px]" aria-hidden="true">
        {PLANS.map((p) => (
          <div
            key={p.id}
            className={`flex h-14 items-center overflow-hidden transition-[flex-grow] duration-1000 ease-out ${FILL[p.id]}`}
            style={{ flexGrow: seen ? share(p) : 1, flexBasis: 0 }}
          >
            {share(p) > 10 && <span className="px-3 text-lg font-semibold">{share(p).toFixed(0)}%</span>}
          </div>
        ))}
      </div>
      <table className="mt-5 w-full text-left">
        <caption className="sr-only">Monthly revenue by plan</caption>
        <thead className="text-[0.9rem] text-soft">
          <tr>
            <th scope="col" className="py-2 font-medium">Plan</th>
            <th scope="col" className="py-2 text-right font-medium">Accounts</th>
            <th scope="col" className="hidden py-2 text-right font-medium sm:table-cell">Per account</th>
            <th scope="col" className="py-2 text-right font-medium">Monthly</th>
          </tr>
        </thead>
        <tbody>
          {PLANS.map((p) => (
            <tr key={p.id} className="border-t border-rule">
              <th scope="row" className="py-3 font-semibold"><span className={`mr-3 inline-block h-3 w-3 ${FILL[p.id]}`} />{p.name}</th>
              <td className="py-3 text-right">{num(p.accounts)}</td>
              <td className="hidden py-3 text-right sm:table-cell">{money(p.mrr / p.accounts)}</td>
              <td className="py-3 text-right font-semibold">{money(p.mrr)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-ink font-semibold">
            <th scope="row" className="py-3">All plans</th>
            <td className="py-3 text-right">{num(PLANS.reduce((n, p) => n + p.accounts, 0))}</td>
            <td className="hidden sm:table-cell" />
            <td className="py-3 text-right">{money(total)}</td>
          </tr>
        </tfoot>
      </table>
    </section>
  )
}
