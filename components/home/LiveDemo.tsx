'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { HomeDemoField, HomeMessages } from '../../i18n/types'
import styles from './LiveDemo.module.css'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

/*
 * Homepage "live" demo: a model is typed out line by line on the left and the
 * generated form, list, OpenAPI and approval flow grow on the right.
 *
 * Everything shown is derived from one number — the elapsed time on a fixed
 * timeline — so the component has no event bookkeeping: pause, replay and the
 * reduced-motion end state are all just a different `elapsed`.
 */

type Tok = [cls: 'k' | 'a' | 's' | 't' | '', text: string]
type DemoEvent = null | 'model' | 'done' | number // number = index of the field that was declared
type Line = { toks: Tok[]; event: DemoEvent; start: number; speed: number; end: number }

const JAVA_TYPE: Record<HomeDemoField['name'], [java: string, json: string]> = {
  employeeId: ['Long', 'integer'],
  amount: ['BigDecimal', 'number'],
  spendDate: ['LocalDate', 'string(date)'],
  status: ['Status', 'enum']
}
const STATUS_FIELD = 3
const PAUSE_AFTER_FIELD = 520
const PAUSE_AFTER_LINE = 120
const HOLD_AT_END = 5200
const FRAME_MS = 32

const plain = (toks: Tok[]) => toks.map(t => t[1]).join('')

function buildTimeline(copy: HomeMessages['demo']) {
  const src: { toks: Tok[]; event: DemoEvent }[] = [
    { toks: [['a', '@Schema'], ['', '(name = '], ['s', `"${copy.modelName}"`], ['', ')']], event: null },
    {
      toks: [['k', 'public class'], ['', ' '], ['t', 'Expense'], ['', ' '], ['k', 'extends'], ['', ' '], ['t', 'BaseModel'], ['', ' {']],
      event: 'model'
    }
  ]
  copy.fields.forEach((f, i) => {
    src.push({ toks: [], event: null })
    src.push({ toks: [['', '  '], ['a', '@Schema'], ['', '(description = '], ['s', `"${f.label}"`], ['', ')']], event: null })
    src.push({ toks: [['', '  '], ['k', 'private'], ['', ' '], ['t', JAVA_TYPE[f.name][0]], ['', ` ${f.name};`]], event: i })
  })
  src.push({ toks: [['', '}']], event: 'done' })

  let t = 300
  const lines: Line[] = src.map(({ toks, event }) => {
    const len = plain(toks).length
    const speed = len > 30 ? 16 : 24
    const start = t
    const end = start + len * speed + 60
    t = end + (typeof event === 'number' ? PAUSE_AFTER_FIELD : PAUSE_AFTER_LINE)
    return { toks, event, start, speed, end }
  })
  return { lines, doneAt: t + 200, loopAt: t + HOLD_AT_END }
}

/** Re-mounts on every `count` change, which replays the card's flash animation. */
function Flash({ count }: { count: number }) {
  return count > 0 ? <span key={count} className={styles.flash} aria-hidden="true" /> : null
}

export function LiveDemo({ copy }: { copy: HomeMessages['demo'] }) {
  const reduced = usePrefersReducedMotion()
  const { lines, doneAt, loopAt } = useMemo(() => buildTimeline(copy), [copy])
  const [elapsed, setElapsed] = useState(0)
  const [inView, setInView] = useState(false)
  const winRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = winRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Advance the clock only while visible; loop after a pause at the end.
  useEffect(() => {
    if (reduced || !inView) return
    let raf = 0
    let last = performance.now()
    let acc = 0
    const frame = (now: number) => {
      acc += now - last
      last = now
      if (acc >= FRAME_MS) {
        const step = acc
        acc = 0
        setElapsed(e => (e + step > loopAt ? 0 : e + step))
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [reduced, inView, loopAt])

  const now = reduced ? loopAt : elapsed
  const fired = lines.filter(l => l.end <= now).map(l => l.event)
  const modelOn = fired.includes('model')
  const fieldsOn = copy.fields.filter((_, i) => fired.includes(i))
  const statusOn = fired.includes(STATUS_FIELD)
  const doneOn = fired.includes('done')
  const visibleLines = lines.filter(l => l.start <= now)

  const status: [keyof HomeMessages['demo']['status'], boolean][] = [
    ['api', modelOn],
    ['view', fieldsOn.length > 0],
    ['flow', statusOn],
    ['abac', modelOn],
    ['audit', doneOn]
  ]

  return (
    <div className={styles.win} ref={winRef}>
      <div className={styles.bar}>
        <i />
        <i />
        <i />
        <span className={`${styles.file} ${styles.mono}`}>{copy.file}</span>
        {!reduced && (
          <button type="button" className={styles.replay} onClick={() => setElapsed(0)}>
            {copy.replay}
          </button>
        )}
      </div>

      <div className={styles.panes}>
        <div className={`${styles.editor} ${styles.mono}`} aria-label={copy.file}>
          {visibleLines.map((l, i) => {
            const typing = now < l.end
            const active = i === visibleLines.length - 1
            return (
              <div key={i} className={`${styles.ln} ${active ? styles.active : ''}`}>
                <span className={styles.no}>{i + 1}</span>
                <span>
                  {typing ? (
                    <>
                      {plain(l.toks).slice(0, Math.floor((now - l.start) / l.speed))}
                      <span className={styles.caret} />
                    </>
                  ) : (
                    l.toks.map(([cls, text], j) =>
                      cls ? <span key={j} className={styles[`tk_${cls}`]}>{text}</span> : text
                    )
                  )}
                </span>
              </div>
            )
          })}
          {now >= doneAt && (
            <div className={styles.ln}>
              <span className={styles.no} />
              <span className={styles.tk_c}>{copy.done}</span>
            </div>
          )}
        </div>

        <div className={styles.out}>
          <div className={styles.card}>
            <Flash count={fieldsOn.length} />
            <h5>
              {copy.cards.form} {fieldsOn.length > 0 && <span className={styles.live}>{copy.updated}</span>}
            </h5>
            {fieldsOn.length === 0 ? (
              <div className={styles.empty}>{copy.waitingField}</div>
            ) : (
              fieldsOn.map(f => (
                <div key={f.name} className={styles.field}>
                  <label>{f.label}</label>
                  <div>{f.sample}</div>
                </div>
              ))
            )}
          </div>

          <div className={styles.card}>
            <Flash count={fieldsOn.length} />
            <h5>
              {copy.cards.table} {fieldsOn.length > 0 && <span className={styles.live}>{copy.updated}</span>}
            </h5>
            {fieldsOn.length === 0 ? (
              <div className={styles.empty}>{copy.waitingField}</div>
            ) : (
              <table>
                <thead>
                  <tr>{fieldsOn.map(f => <th key={f.name}>{f.label}</th>)}</tr>
                </thead>
                <tbody>
                  {[0, 1, 2].map(r => (
                    <tr key={r}>
                      {fieldsOn.map(f => (
                        <td key={f.name}>
                          {f.name === 'status' ? <span className={styles.pill}>{f.rows[r]}</span> : f.rows[r]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className={styles.card}>
            <Flash count={(modelOn ? 1 : 0) + fieldsOn.length} />
            <h5>
              {copy.cards.api} {modelOn && <span className={styles.live}>{copy.updated}</span>}
            </h5>
            {!modelOn ? (
              <div className={styles.empty}>{copy.waitingModel}</div>
            ) : (
              <>
                {[['POST', 'createOne'], ['POST', 'searchPage'], ['GET', 'readOne'], ['POST', 'updateOne']].map(([m, op]) => (
                  <div key={op} className={`${styles.ep} ${styles.mono}`}>
                    <b>{m}</b>/Expense/{op}
                  </div>
                ))}
                <div className={`${styles.ep} ${styles.mono} ${styles.dim}`}>{copy.moreEndpoints}</div>
                <div className={`${styles.schema} ${styles.mono}`}>
                  <div>{'Expense {'}</div>
                  {fieldsOn.map(f => (
                    <div key={f.name}>
                      {'  '}
                      <span className={styles.tk_s}>&quot;{f.name}&quot;</span>: {JAVA_TYPE[f.name][1]}
                    </div>
                  ))}
                  {doneOn && <div>{'}'}</div>}
                </div>
              </>
            )}
          </div>

          <div className={styles.card}>
            <Flash count={statusOn ? 1 : 0} />
            <h5>
              {copy.cards.flow} {statusOn && <span className={styles.live}>{copy.updated}</span>}
            </h5>
            {!statusOn ? (
              <div className={styles.empty}>{copy.waitingStatus}</div>
            ) : (
              <>
                <div className={styles.flow}>
                  {copy.flowNodes.map((n, i) => (
                    <span key={n} className={styles.flowStep}>
                      {i > 0 && <em>→</em>}
                      <span className={i === 1 ? styles.now : undefined} style={{ animationDelay: `${i * 0.15}s` }}>
                        {n}
                      </span>
                    </span>
                  ))}
                </div>
                <div className={`${styles.rule} ${styles.mono}`}>{copy.flowRule}</div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className={`${styles.status} ${styles.mono}`}>
        {status.map(([k, on]) => (
          <span key={k} className={on ? styles.on : undefined}>
            {copy.status[k]}
          </span>
        ))}
      </div>
    </div>
  )
}
