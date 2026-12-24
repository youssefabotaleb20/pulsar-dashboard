import { PORTFOLIO } from './Notice'

const link = 'inline-block py-2 font-semibold underline decoration-rule decoration-2 underline-offset-4 hover:decoration-ink transition-colors'

export default function Footer({ onAbout }) {
  return (
    <footer className="mt-20 border-t border-rule sm:mt-28">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-x-10 gap-y-3 px-4 py-8 sm:px-8">
        <p className="max-w-[60ch] leading-relaxed text-soft">
          <strong className="font-semibold text-ink">Pulsar is a portfolio project by Youssef Abotaleb.</strong> The company, its customers and every number are simulated.
        </p>
        <div className="flex flex-wrap gap-x-7">
          <button onClick={onAbout} className={link}>About this demo</button>
          <a href={PORTFOLIO} target="_blank" rel="noopener noreferrer" className={link}>View my portfolio</a>
          <a href="https://github.com/youssefabotaleb20/pulsar-dashboard" target="_blank" rel="noopener noreferrer" className={link}>Source code</a>
        </div>
      </div>
    </footer>
  )
}
