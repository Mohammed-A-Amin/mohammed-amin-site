import { Link } from 'react-router-dom'

export default function Now() {
  return (
    <section className="now-shell">
      <p className="page-kicker">Now</p>
      <h1 className="now-title">What I'm doing now</h1>
      <p className="page-intro">
        <Link className="inline-link" to="archive/2026-04-10">
          Archived update from April 10, 2026
        </Link>
      </p>
    </section>
  )
}
