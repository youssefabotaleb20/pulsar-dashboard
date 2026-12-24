# Pulsar

An analytics dashboard for a made-up software company, built as a portfolio project. Its main chart plots every day of use as one ink trace, the way radio astronomers plot pulsar signals, with a red pen drawing today as it happens.

**Live demo:** https://youssefabotaleb20.github.io/pulsar-dashboard/

Part of [Youssef Abotaleb's portfolio](https://youssefabotaleb20.github.io/Portfolio/). Everything shown is simulated, and the site says so in a notice on the first visit and in the footer.

## What you can do in it

- Read any hour of any day on the pulse chart by pointer, touch or arrow keys
- Switch the whole page between 7 days, 30 days, 90 days and 12 months
- Compare six metrics with the period before
- See who joined and left, traffic sources, revenue by plan, customers and recent activity
- Open the numbers behind the trend and user charts, or export the chosen range as CSV

## Stack

- React 18 and Vite 6
- Tailwind CSS 3
- Canvas 2D for the pulse chart, Chart.js 4 (react-chartjs-2) for the trend and user charts
- Archivo variable font, served with the site
- PHP 8 sample endpoint for local experiments (optional; the live site doesn't use it)

## Local setup

Needs Node 20 or newer.

```bash
npm install
npm run dev       # http://localhost:5173/pulsar-dashboard/
npm run build     # production files in dist/
npm run preview   # serve the production build
```

To try the sample API as well, run `php -S localhost:8000 -t api/`. The dev server passes `/api` requests to it.

| Endpoint | Returns |
| --- | --- |
| `/api/metrics.php` | Summary figures |
| `/api/metrics.php?type=revenue` | Revenue and users by month |
| `/api/metrics.php?type=traffic` | Traffic sources |
| `/api/metrics.php?type=users` | Recent activity |
| `/api/metrics.php?type=customers` | Customers |

## Environment variables

None.

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages through `.github/workflows/deploy.yml`.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how it fits together and why.
