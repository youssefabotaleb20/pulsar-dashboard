import { useMemo, useState } from 'react'
import { getDashboard } from './data'
import Header from './components/Header'
import PulseRecord from './components/PulseRecord'
import Trends from './components/Trends'
import UserFlow from './components/UserFlow'
import TrafficSources from './components/TrafficSources'
import Plans from './components/Plans'
import CustomerTable from './components/CustomerTable'
import ActivityFeed from './components/ActivityFeed'
import Notice, { noticeSeen } from './components/Notice'
import Footer from './components/Footer'

export default function App() {
  const [length, setLength] = useState(30)
  const [noticeOpen, setNoticeOpen] = useState(() => !noticeSeen())
  const data = useMemo(() => getDashboard(length), [length])

  return (
    <>
      <a href="#live" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:top-2 focus:left-2 focus:bg-sheet focus:px-4 focus:py-2">
        Skip to the dashboard
      </a>
      <Header length={length} setLength={setLength} />
      <main className="mx-auto max-w-[1360px] px-4 sm:px-8">
        <PulseRecord data={data} waiting={noticeOpen} />
        <Trends data={data} />
        <section id="users" className="grid gap-x-16 gap-y-14 pt-16 sm:pt-20 lg:grid-cols-[7fr_5fr]">
          <UserFlow data={data} />
          <TrafficSources data={data} />
        </section>
        <Plans />
        <section id="customers" className="grid gap-x-16 gap-y-14 pt-16 sm:pt-20 lg:grid-cols-[7fr_5fr]">
          <CustomerTable />
          <ActivityFeed />
        </section>
      </main>
      <Footer onAbout={() => setNoticeOpen(true)} />
      {noticeOpen && <Notice onClose={() => setNoticeOpen(false)} />}
    </>
  )
}
