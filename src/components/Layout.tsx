import { useEffect } from 'react'
import { Github, GraduationCap, Instagram, Linkedin } from 'lucide-react'
import Nav from './Nav'

function XLogo({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="-2 -2 28 28" fill="currentColor" aria-hidden>
      <path d="M18.9 2h3.4l-7.5 8.6L23.6 22h-6.9l-5.4-7.1L5.1 22H1.7l8-9.2L1.3 2h7.1l4.9 6.5L18.9 2Zm-1.2 18h1.9L7.4 3.9h-2L17.7 20Z" />
    </svg>
  )
}

const socialLinks = [
  {
    href: 'https://www.linkedin.com/in/mohammed-a-amin/',
    label: 'LinkedIn',
    icon: Linkedin
  },
  {
    href: 'https://github.com/Mohammed-A-Amin',
    label: 'GitHub',
    icon: Github
  },
  {
    href: 'https://scholar.google.com/citations?hl=en&user=M8vdbgEAAAAJ',
    label: 'Google Scholar',
    icon: GraduationCap
  },
  {
    href: 'https://www.instagram.com/moh4mm3dd',
    label: 'Instagram',
    icon: Instagram
  },
  {
    href: 'https://x.com/moaaminn',
    label: 'X (@moaaminn)',
    icon: XLogo
  }
]

export default function Layout({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark')
    localStorage.removeItem('theme')
    localStorage.removeItem('theme-v2')
  }, [])

  return (
    <div className="app-shell">
      <header className="header">
        <Nav />
      </header>
      <div className="container">
        {children}
      </div>
      <footer className="container footer">
        <div className="footer-meta">
          © 2026 Mohammed Amin
        </div>
        <div className="footer-socials" aria-label="Social links">
          {socialLinks.map(({ href, label, icon: Icon }) => (
            <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}>
              <Icon size={18} strokeWidth={1.8} aria-hidden />
            </a>
          ))}
        </div>
        <div className="footer-links">
          <a className="link" href="mailto:mohammedamin@berkeley.edu">mohammedamin@berkeley.edu</a>
        </div>
      </footer>
    </div>
  )
}
