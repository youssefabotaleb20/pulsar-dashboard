// Simulated data for the dashboard.
//
// Every figure on the page is worked out from one list of days, so the numbers
// always agree with each other and with the chosen date range. The noise is
// seeded by calendar date: reloading the page gives the same history.

export const RANGES = [
  { days: 7, label: '7 days', short: '7d' },
  { days: 30, label: '30 days', short: '30d' },
  { days: 90, label: '90 days', short: '90d' },
  { days: 365, label: '12 months', short: '12m' },
]

export const PLANS = [
  { id: 'enterprise', name: 'Enterprise', accounts: 14, mrr: 32760 },
  { id: 'pro', name: 'Pro', accounts: 41, mrr: 12300 },
  { id: 'starter', name: 'Starter', accounts: 87, mrr: 3230 },
]

const SOURCES = ['Organic', 'Direct', 'Social', 'Referral']

// 12 months, the 12 months before it to compare with, and 30 days of lead-in for churn.
const HISTORY = 365 * 2 + 30
const WEEKDAY = [0.7, 1.06, 1.12, 1.14, 1.08, 0.97, 0.68] // Sunday first

const random = (seed) => {
  let t = (seed * 2654435761) >>> 0
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const sum = (list, pick) => list.reduce((total, item) => total + pick(item), 0)
const mean = (list, pick) => sum(list, pick) / list.length

const growth = (age, perYear) => Math.exp((-perYear * age) / 365)
const wobble = (age) => 0.03 * (Math.sin(age / 31) + Math.sin(age / 13) * 0.6)

// Uneven steps, as accounts upgrade and leave: a new level every four days.
const step = (age, plan) => (random(Math.floor(age / 4) * 8 + plan + 9001) - 0.5) * 0.022

const midnight = new Date()
midnight.setHours(0, 0, 0, 0)

function makeDay(age) {
  const date = new Date(midnight)
  date.setDate(date.getDate() - age)
  const seed = Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5)
  const r = (n) => random(seed * 16 + n)
  const level = growth(age - 1, 0.85) * (1 + wobble(age) - wobble(1))
  const week = WEEKDAY[date.getDay()]
  const active = level * week * (0.95 + r(1) * 0.1)
  const social = 0.18 - 0.05 * (1 - growth(age, 1)) + (r(6) - 0.5) * 0.03
  const referral = 0.12 + (r(7) - 0.5) * 0.02
  const direct = 0.28 + (r(8) - 0.5) * 0.03
  return {
    date,
    seed,
    active,
    perUser: 1.5 + r(2) * 0.16,
    seconds: growth(age, 0.35) * (0.96 + r(3) * 0.08),
    signups: level * week * (0.75 + r(4) * 0.5),
    lost: level * (0.25 + r(5) * 1.5),
    mrr: PLANS.map((p, i) => p.mrr * growth(age - 1, [1, 0.75, 0.45][i]) * (1 + (wobble(age) - wobble(1)) / 2 + step(age, i) - step(1, i))),
    shares: [1 - direct - social - referral, direct, social, referral],
  }
}

// Scale a field so its last 30 days come to a known figure.
function calibrate(days, key, target, whole) {
  const last = days.slice(-30)
  const scale = target / mean(last, (d) => d[key])
  days.forEach((d) => { d[key] = whole ? Math.round(d[key] * scale) : d[key] * scale })
  if (!whole) return
  // Rounding leaves the total a few out; spread the difference over single days.
  let gap = Math.round(target * 30) - sum(last, (d) => d[key])
  for (let i = 0; gap !== 0; i = (i + 7) % 30) {
    if (last[i][key] + Math.sign(gap) < 0) continue
    last[i][key] += Math.sign(gap)
    gap -= Math.sign(gap)
  }
}

const history = Array.from({ length: HISTORY }, (_, i) => makeDay(HISTORY - i))
calibrate(history, 'active', 3842)
calibrate(history, 'seconds', 272)
calibrate(history, 'signups', 13, true)
calibrate(history, 'lost', 92 / 30, true)
history.forEach((d) => {
  d.active = Math.round(d.active)
  d.sessions = Math.round(d.active * d.perUser)
  d.revenue = sum(d.mrr, (x) => x)
})
history.forEach((d, i) => {
  const month = history.slice(Math.max(0, i - 29), i + 1)
  d.churn = ((sum(month, (x) => x.lost) / month.length) * 30 * 100) / mean(month, (x) => x.active)
})

// ── People online through the day ───────────────────────────────────────────

export const SAMPLES = 24 * 4 + 1 // one every 15 minutes, both midnights included

const hump = (h, centre, width) => Math.exp(-(((h - centre) / width) ** 2))

function trace(day) {
  const weekend = day.date.getDay() % 6 === 0
  const r = (n) => random(day.seed * 512 + n)
  const shift = (r(0) - 0.5) * 1.1
  const morning = 0.75 + r(1) * 0.4
  const afternoon = 0.8 + r(2) * 0.4
  return Array.from({ length: SAMPLES }, (_, i) => {
    const h = i / 4
    const shape = weekend
      ? 0.05 + hump(h, 12.5 + shift, 3.4) * 0.6 * morning + hump(h, 20 + shift, 2.4) * 0.75 * afternoon
      : 0.03 + hump(h, 10.4 + shift, 1.7) * morning + hump(h, 14.9 + shift, 2) * afternoon + hump(h, 20.3, 1.5) * 0.24
    const noise = 1 + (r(10 + i) - 0.5) * 0.3 + (r(200 + (i >> 1)) - 0.5) * 0.22
    return Math.round(day.active * 0.21 * shape * noise)
  })
}
history.slice(-365).forEach((d) => { d.trace = trace(d) })

const today = makeDay(0)
today.active = mean(history.slice(-30), (d) => d.active) * WEEKDAY[today.date.getDay()]
today.trace = trace(today)

/** Today's trace, read at any moment. */
export function onlineAt(date) {
  const at = (date.getHours() + date.getMinutes() / 60) * 4
  const i = Math.floor(at)
  return today.trace[i] + (today.trace[i + 1] - today.trace[i]) * (at - i)
}

// ── Date ranges ─────────────────────────────────────────────────────────────

/** Days up to 30, weeks beyond that. Weeks are counted back from yesterday. */
function buckets(days) {
  if (days.length <= 30) return days.map((d) => [d])
  const out = []
  for (let end = days.length; end > 0; end -= 7) out.unshift(days.slice(Math.max(0, end - 7), end))
  if (out[0].length < 3) out.splice(0, 2, [...out[0], ...out[1]])
  return out
}

const change = (now, before) => ((now - before) / before) * 100
const churnRate = (days) => ((sum(days, (d) => d.lost) / days.length) * 30 * 100) / mean(days, (d) => d.active)

export const METRICS = [
  { id: 'revenue', label: 'Monthly revenue', chart: 'Monthly recurring revenue', format: 'money', total: (d) => d.at(-1).revenue, point: (b) => b.at(-1).revenue },
  { id: 'active', label: 'Daily active users', chart: 'Active users per day', format: 'num', total: (d) => mean(d, (x) => x.active), point: (b) => mean(b, (x) => x.active) },
  { id: 'sessions', label: 'Sessions', chart: 'Sessions per day', format: 'num', total: (d) => sum(d, (x) => x.sessions), point: (b) => mean(b, (x) => x.sessions) },
  { id: 'signups', label: 'Signups', chart: 'Signups per day', format: 'num', total: (d) => sum(d, (x) => x.signups), point: (b) => mean(b, (x) => x.signups) },
  { id: 'churn', label: 'Monthly churn', chart: 'Users lost over the previous 30 days', format: 'percent', lowerIsBetter: true, total: churnRate, point: (b) => b.at(-1).churn },
  { id: 'seconds', label: 'Average session', chart: 'Average session length', format: 'minutes', total: (d) => mean(d, (x) => x.seconds), point: (b) => mean(b, (x) => x.seconds) },
]

export function getDashboard(length) {
  const now = history.slice(-length)
  const before = history.slice(-length * 2, -length)
  const nowBuckets = buckets(now)
  const beforeBuckets = buckets(before)
  const weekly = length > 30

  const metrics = METRICS.map((m) => {
    const value = m.total(now)
    const earlier = m.total(before)
    const isRate = m.id === 'churn'
    const exact = isRate ? value - earlier : change(value, earlier)
    const delta = Math.round(exact * 10) / 10
    return {
      ...m,
      value,
      delta,
      deltaText: isRate ? `${Math.abs(delta).toFixed(1)} pts` : `${Math.abs(delta).toFixed(1)}%`,
      good: m.lowerIsBetter ? delta <= 0 : delta >= 0,
      series: nowBuckets.map(m.point),
      earlier: beforeBuckets.map(m.point),
    }
  })

  const sessions = sum(now, (d) => d.sessions)
  const sources = SOURCES.map((name, i) => {
    const count = sum(now, (d) => d.sessions * d.shares[i])
    const share = (count / sessions) * 100
    const old = (sum(before, (d) => d.sessions * d.shares[i]) / sum(before, (d) => d.sessions)) * 100
    return { name, count, share, delta: share - old }
  })

  let busiest = { people: 0 }
  now.forEach((d) => d.trace.forEach((people, i) => {
    if (people > busiest.people) busiest = { people, date: d.date, hour: i / 4 }
  }))

  // One trace per day, or the average day of each week when a year is showing.
  const past = length > 90
    ? nowBuckets.map((b) => ({
        date: b[0].date,
        week: true,
        trace: b[0].trace.map((_, i) => mean(b, (d) => d.trace[i])),
      }))
    : now.map((d) => ({ date: d.date, trace: d.trace }))

  return {
    length,
    weekly,
    metrics,
    sources,
    busiest,
    traces: [...past, { date: today.date, today: true, trace: today.trace }],
    buckets: nowBuckets.map((b) => ({
      date: b[0].date,
      signups: sum(b, (d) => d.signups),
      lost: sum(b, (d) => d.lost),
    })),
    totals: { signups: sum(now, (d) => d.signups), lost: sum(now, (d) => d.lost) },
  }
}

export function toCsv(length) {
  const iso = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
  const rows = history.slice(-length).map((d) =>
    [iso(d.date), Math.round(d.revenue), d.active, d.sessions, d.signups, d.lost, Math.round(d.seconds)].join(','))
  return ['date,mrr_usd,active_users,sessions,signups,users_lost,avg_session_seconds', ...rows].join('\n')
}

// ── Customers and activity ──────────────────────────────────────────────────

export const CUSTOMERS = [
  { name: 'Nova Labs', plan: 'Enterprise', mrr: 3200, status: 'active', use: [30, 34, 33, 40, 44, 43, 50, 55, 58, 57, 66, 72] },
  { name: 'Acme Corp', plan: 'Enterprise', mrr: 2400, status: 'active', use: [52, 50, 55, 54, 58, 53, 57, 60, 56, 61, 59, 63] },
  { name: 'Bright Media', plan: 'Pro', mrr: 1200, status: 'active', use: [22, 26, 21, 30, 28, 35, 27, 36, 33, 31, 38, 36] },
  { name: 'Startup XYZ', plan: 'Pro', mrr: 890, status: 'trial', use: [0, 0, 0, 0, 0, 0, 0, 0, 6, 15, 24, 31] },
  { name: 'DevCo Inc', plan: 'Starter', mrr: 0, status: 'cancelled', use: [18, 20, 17, 15, 16, 11, 9, 7, 4, 3, 1, 0] },
]

export const ACTIVITY = [
  { who: 'Sara K.', did: 'upgraded Nova Labs to the Enterprise plan', when: '2 minutes ago', kind: 'up' },
  { who: 'Omar R.', did: 'launched a new campaign', when: '14 minutes ago', kind: 'note' },
  { who: 'DevCo Inc', did: 'cancelled their subscription', when: '1 hour ago', kind: 'down' },
  { who: 'Nour A.', did: 'exported the monthly report', when: '1 hour ago', kind: 'note' },
  { who: 'Ali M.', did: 'added 3 people to the team', when: '3 hours ago', kind: 'up' },
  { who: 'Hana S.', did: 'connected Google Analytics', when: 'Yesterday', kind: 'note' },
]
