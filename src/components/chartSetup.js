import {
  Chart, BarController, BarElement, CategoryScale, LineController,
  LineElement, LinearScale, PointElement, Tooltip,
} from 'chart.js'
import { C, FONT } from '../lib/theme'
import { reducedMotion } from '../lib/hooks'

// A hairline that follows the pointer to the nearest date.
const crosshair = {
  id: 'crosshair',
  beforeDatasetsDraw(chart) {
    const active = chart.tooltip?.getActiveElements?.()[0]
    if (!active) return
    const { ctx, chartArea } = chart
    ctx.save()
    ctx.strokeStyle = C.pencil
    ctx.beginPath()
    ctx.moveTo(active.element.x, chartArea.top)
    ctx.lineTo(active.element.x, chartArea.bottom)
    ctx.stroke()
    ctx.restore()
  },
}

Chart.register(
  BarController, BarElement, CategoryScale, LineController,
  LineElement, LinearScale, PointElement, Tooltip, crosshair,
)
Chart.defaults.font.family = FONT
Chart.defaults.font.size = 13
Chart.defaults.color = C.soft

/** Options shared by both charts. `read` turns a value into text for the tooltip. */
export const chartOptions = ({ tick, read, title }) => ({
  responsive: true,
  maintainAspectRatio: false,
  animation: reducedMotion() ? false : { duration: 900, easing: 'easeOutQuart' },
  interaction: { mode: 'index', intersect: false },
  plugins: {
    tooltip: {
      backgroundColor: C.ink,
      titleColor: C.sheet,
      bodyColor: C.sheet,
      titleFont: { weight: 400 },
      bodyFont: { weight: 600 },
      padding: 10,
      cornerRadius: 0,
      boxWidth: 12,
      boxHeight: 2,
      boxPadding: 6,
      callbacks: {
        title: (items) => title(items[0].dataIndex),
        label: (item) => `${read(item.raw)} ${item.dataset.label}`,
        labelColor: (item) => ({ backgroundColor: item.dataset.keyColor, borderColor: item.dataset.keyColor }),
      },
    },
  },
  scales: {
    x: {
      grid: { display: false },
      border: { color: C.rule },
      ticks: { maxRotation: 0, autoSkipPadding: 24 },
    },
    y: {
      grid: { color: C.grid },
      border: { display: false },
      ticks: { maxTicksLimit: 6, padding: 8, callback: tick },
    },
  },
})
