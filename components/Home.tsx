'use client'

import Link from 'next/link'
import { useEffect, useRef, type RefObject } from 'react'
import { getHomeMessages } from '../i18n/get-messages'
import {
  getLocaleRootPath,
  prefixPathWithLocale,
  type Locale
} from '../i18n/routing'
import styles from './Home.module.css'
import { FactoryScene } from './home/FactoryScene'
import { LiveDemo } from './home/LiveDemo'

function Icon({ name }: { name: string }) {
  const common = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none' as const }
  const stroke = { stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

  switch (name) {
    case 'metadata':
      return (
        <svg {...common}>
          <path {...stroke} d="M4 7c0-1.657 3.582-3 8-3s8 1.343 8 3-3.582 3-8 3-8-1.343-8-3Z" />
          <path {...stroke} d="M4 7v10c0 1.657 3.582 3 8 3s8-1.343 8-3V7" />
          <path {...stroke} d="M4 12c0 1.657 3.582 3 8 3s8-1.343 8-3" />
        </svg>
      )
    case 'flow':
      return (
        <svg {...common}>
          <path {...stroke} d="M7 7h10" />
          <path {...stroke} d="M7 17h10" />
          <path {...stroke} d="M7 7l-3 3 3 3" />
          <path {...stroke} d="M17 17l3-3-3-3" />
        </svg>
      )
    case 'security':
      return (
        <svg {...common}>
          <path {...stroke} d="M12 3l8 4v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V7l8-4Z" />
          <path {...stroke} d="M9.5 12l2 2 3-4" />
        </svg>
      )
    case 'integration':
      return (
        <svg {...common}>
          <path {...stroke} d="M10 13a5 5 0 0 1 0-7l1-1a5 5 0 0 1 7 7l-1 1" />
          <path {...stroke} d="M14 11a5 5 0 0 1 0 7l-1 1a5 5 0 0 1-7-7l1-1" />
        </svg>
      )
    case 'timeline':
      return (
        <svg {...common}>
          <path {...stroke} d="M4 6h16" />
          <path {...stroke} d="M8 6v14" />
          <path {...stroke} d="M8 10h8" />
          <path {...stroke} d="M8 14h6" />
        </svg>
      )
    case 'i18n':
      return (
        <svg {...common}>
          <path {...stroke} d="M3 5h8" />
          <path {...stroke} d="M7 5v14" />
          <path {...stroke} d="M5 19h4" />
          <path {...stroke} d="M13 7h8" />
          <path {...stroke} d="M13 17h8" />
          <path {...stroke} d="M13 7c1 4 3 7 8 10" />
        </svg>
      )
    case 'database':
      return (
        <svg {...common}>
          <path {...stroke} d="M4 6c0-1.657 3.582-3 8-3s8 1.343 8 3-3.582 3-8 3-8-1.343-8-3Z" />
          <path {...stroke} d="M4 6v12c0 1.657 3.582 3 8 3s8-1.343 8-3V6" />
        </svg>
      )
    case 'tenant':
      return (
        <svg {...common}>
          <path {...stroke} d="M16 11a4 4 0 1 0-8 0" />
          <path {...stroke} d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
        </svg>
      )
    default:
      return (
        <svg {...common}>
          <path {...stroke} d="M12 2v20" />
          <path {...stroke} d="M2 12h20" />
        </svg>
      )
  }
}

/** Section colour the navbar should take while that section is under it (see `style.css`). */
type NavTone = 'sky' | 'base' | 'light'

function useNavTone(sections: RefObject<HTMLElement | null>[]) {
  useEffect(() => {
    const root = document.documentElement
    const update = () => {
      const navBottom = document.querySelector('.nextra-navbar')?.getBoundingClientRect().bottom ?? 64
      for (const ref of sections) {
        const el = ref.current
        if (!el) continue
        const r = el.getBoundingClientRect()
        if (r.top <= navBottom && r.bottom > navBottom) {
          root.dataset.homeNav = el.dataset.nav as NavTone
          return
        }
      }
      delete root.dataset.homeNav
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      delete root.dataset.homeNav
    }
  }, [sections])
}

export default function Home({ locale }: { locale: Locale }) {
  const localePath = getLocaleRootPath(locale)
  const copy = getHomeMessages(locale)
  const prefixHref = (href: string) => prefixPathWithLocale(href, locale)
  const quickStartHref = prefixHref('/docs/start/quickStart')

  const heroRef = useRef<HTMLElement>(null)
  const demoRef = useRef<HTMLElement>(null)
  const featuresRef = useRef<HTMLElement>(null)
  const sectionsRef = useRef([heroRef, demoRef, featuresRef])
  useNavTone(sectionsRef.current)

  return (
    <div className={styles.page}>
      {/* 1. Hero: the production line */}
      <section ref={heroRef} data-nav="sky" className={styles.hero}>
        <div className={styles.cloud} style={{ top: 40, width: 120, height: 26, animationDuration: '70s', animationDelay: '-20s' }} aria-hidden="true" />
        <div className={styles.cloud} style={{ top: 150, width: 80, height: 18, animationDuration: '95s', animationDelay: '-60s' }} aria-hidden="true" />
        <div className={styles.cloud} style={{ top: 10, width: 160, height: 30, animationDuration: '120s', animationDelay: '-5s' }} aria-hidden="true" />

        <div className={styles.heroCopy}>
          <h1 className={styles.h1}>
            {copy.hero.h1}
            <br />
            <span className={styles.h1Em}>{copy.hero.h2}</span>
          </h1>
          <p className={styles.lead}>{copy.hero.lead}</p>
          <div className={styles.ctaRow}>
            <Link className={styles.primaryCta} href={quickStartHref}>
              {copy.hero.primaryCta}
            </Link>
            <a className={styles.secondaryCta} href="#demo">
              {copy.hero.demoCta}
            </a>
          </div>
        </div>

        <div className={styles.scene}>
          <FactoryScene copy={copy.factory} />
        </div>
      </section>

      {/* 2. What actually comes out of the line */}
      <section ref={demoRef} data-nav="base" id="demo" className={styles.demo}>
        <header className={styles.demoHead}>
          <div className={styles.eyebrow}>{copy.demo.eyebrow}</div>
          <h2 className={styles.demoTitle}>
            {copy.demo.title}
            <br />
            <span className={styles.underline}>{copy.demo.titleEm}</span>
          </h2>
          <p className={styles.demoDesc}>{copy.demo.desc}</p>
        </header>
        <div className={styles.demoWin}>
          <LiveDemo copy={copy.demo} />
        </div>
        <div className={styles.demoAfter}>
          <Link href={quickStartHref}>{copy.demo.afterCta}</Link>
        </div>
      </section>

      {/* 3. Capabilities + closing call to action */}
      <section ref={featuresRef} data-nav="light" className={styles.features}>
        <div className={styles.container}>
          <header className={styles.sectionHeader}>
            <h2 className={styles.h2}>{copy.features.title}</h2>
            <p className={styles.sub}>{copy.features.subtitle}</p>
          </header>

          <div className={styles.featureGrid}>
            {copy.features.items.map(item => (
              <div key={item.title} className={styles.featureCard}>
                <div className={styles.featureIcon}>
                  <Icon name={item.icon} />
                </div>
                <div className={styles.featureTitle}>{item.title}</div>
                <div className={styles.featureDesc}>{item.desc}</div>
              </div>
            ))}
          </div>

          <div className={styles.closing}>
            <h2 className={styles.h2}>{copy.closing.title}</h2>
            <p className={styles.sub}>{copy.closing.desc}</p>
            <div className={styles.ctaRow}>
              <Link className={styles.primaryCta} href={`${localePath}/docs`}>
                {copy.closing.primaryCta}
              </Link>
              <a
                className={styles.secondaryCta}
                href="https://github.com/softa-io/softa"
                target="_blank"
                rel="noopener noreferrer"
              >
                {copy.closing.secondaryCta}
              </a>
            </div>
            <nav className={styles.closingLinks} aria-label={copy.closing.linksTitle}>
              <span className={styles.closingLinksTitle}>{copy.closing.linksTitle}</span>
              {copy.closing.links.map(item =>
                'external' in item && item.external ? (
                  <a key={item.title} href={item.href} target="_blank" rel="noopener noreferrer">
                    {item.title} ↗
                  </a>
                ) : (
                  <Link key={item.title} href={prefixHref(item.href)}>
                    {item.title} →
                  </Link>
                )
              )}
            </nav>
          </div>
        </div>
      </section>
    </div>
  )
}
