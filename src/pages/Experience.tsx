import { ExternalLink } from 'lucide-react'
import experience from '../data/experience'

const entries = experience.map((item) => ({
  ...item,
  startYear: item.period.match(/\b\d{4}\b/)?.[0]
}))

export default function Experience() {
  return (
    <section className="page-shell experience-shell">
      <header className="experience-page-header">
        <div>
          <h1 className="page-title">Experience</h1>
          <p className="page-note">{entries.length} roles</p>
        </div>
        <a
          className="button secondary"
          href="https://www.linkedin.com/in/mohammed-a-amin/"
          target="_blank"
          rel="noreferrer"
        >
          LinkedIn <ExternalLink size={14} aria-hidden />
        </a>
        <p className="page-note">
          I&apos;ve had the chance to work, research, and build with many talented people across different industries, companies, and teams.
        </p>
      </header>
      <ol className="experience-list" role="list">
        {entries.map((item, index) => (
          <li key={`${item.organization}-${item.title}`} className="experience-entry">
            <span className="experience-year" aria-hidden>
              {item.startYear !== entries[index - 1]?.startYear && item.startYear}
            </span>
            <span className="experience-marker" data-current={item.period.endsWith('Present')} aria-hidden />
            <div className="experience-role">
              <img className="experience-logo" src={item.logo} alt="" width={32} height={32} />
              <div>
                <h2>{item.organization}</h2>
                <p>{item.title}</p>
              </div>
            </div>
            <p className="experience-period">{item.period.replace(' - ', ' – ')}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
