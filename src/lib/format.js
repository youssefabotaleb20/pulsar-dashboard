const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const tenth = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })
const short = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

export const num = (n) => whole.format(n)
export const oneDecimal = (n) => tenth.format(n)
export const compact = (n) => (Math.abs(n) < 10000 ? tenth.format(n) : short.format(n))
export const money = (n) => `$${whole.format(n)}`
export const percent = (n) => `${n.toFixed(1)}%`
export const minutes = (sec) => {
  const s = Math.round(sec)
  return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`
}
export const clock = (h) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`

const date = (options) => {
  const f = new Intl.DateTimeFormat('en-GB', options)
  return (d) => f.format(d)
}
export const dayMonth = date({ day: 'numeric', month: 'short' })
export const longDay = date({ weekday: 'long', day: 'numeric', month: 'long' })
export const shortDay = date({ weekday: 'short', day: 'numeric', month: 'short' })
