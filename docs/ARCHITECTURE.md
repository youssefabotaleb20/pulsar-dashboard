# Pulsar architecture

Pulsar is a single-page React app with no backend. It simulates two years of a software company's usage in the browser and draws it.

## Components

| Part | What it does |
| --- | --- |
| `src/data.js` | Generates the simulated days, and turns a date range into every figure on the page |
| `src/App.jsx` | Holds the date range and the notice state, and lays out the sections |
| `components/Header.jsx` | Section links, date range, CSV export |
| `components/PulseRecord.jsx` | The pulse chart: one trace per day on a canvas, plus today's live pen |
| `components/Trends.jsx` | Six metrics that switch one line chart, compared with the period before |
| `components/UserFlow.jsx` | People who joined and left |
| `components/TrafficSources.jsx`, `Plans.jsx`, `CustomerTable.jsx`, `ActivityFeed.jsx` | The remaining sections, in HTML and SVG |
| `components/chartSetup.js` | Chart.js registration, shared options and the crosshair |
| `components/DataTable.jsx` | The "Show the numbers" table under a chart |
| `components/Notice.jsx`, `Footer.jsx` | The portfolio-project notice |
| `lib/theme.js` | Colours for canvas drawing, matching `tailwind.config.js` |
| `api/metrics.php` | Sample PHP endpoint with its own fixed figures. The app never calls it |

## Data flow

1. On load, `data.js` builds one record per day for the last 760 days: active users, sessions, signups, users lost, revenue by plan and traffic shares. The last 365 days and today also get a trace of people online every 15 minutes.
2. Noise is seeded by calendar date, so a reload shows the same history. The last 30 days are scaled to fixed figures (3,842 active users a day, 390 signups, $48,290 monthly revenue).
3. `getDashboard(days)` cuts that list into the chosen range and the range before it. Metrics, charts, traffic and the pulse chart all read the result, so they always agree.
4. Ranges cover complete days and end yesterday. Today appears only on the pulse chart.
5. Plans, customers and activity show the current state, so the date range doesn't change them.

Nothing is sent anywhere. The only thing stored is a `sessionStorage` flag that keeps the notice from opening again in the same visit.

## Hosting

GitHub Pages, through `.github/workflows/deploy.yml` on every push to `main`. Vite's `base` is `/pulsar-dashboard/`.

## Key decisions

- **A pulsar plot as the main chart.** Pulsar signals are usually shown as stacked traces, one per pulse. Days of use have the same shape, so the name, the look and the data all come from one idea. Weekends and busy hours show up without any labels.
- **Recorder paper instead of a dark theme.** The first version was neon on black with identical cards. Pale green paper, ink lines and one red pen are specific to the subject. Red always means the current period.
- **Hand-written canvas for the pulse chart.** 90 traces of 97 points, each hiding the ones behind it, are awkward in a chart library. Finished traces go on their own layer once, and only the pen is redrawn while it moves.
- **Chart.js for the ordinary charts.** It gives animation between ranges and tooltips for little code.
- **One generated data set.** The first version kept separate numbers in each component, and some disagreed. Now a figure can't contradict another one.
- **Only controls that work.** Menu items, notifications, the profile button and "New Report" did nothing in the first version. The menu now links to the sections, and the rest were removed or replaced.
- **No outside requests.** Fonts are bundled, and the stock portraits were removed.
- **Reduced motion and keyboard.** With reduced motion on, everything is drawn in place. The pulse chart reads out with the arrow keys.
