import { useEffect, useRef, useState } from 'react'
import { Scene } from './scene/Scene'
import type { CamSample } from './scene/DevRig'
import {
  CAM_FACE,
  DANCE1_MS,
  DANCE2_MS,
  INTRO_CARD_MS,
} from './experience/config'
import type { Phase } from './experience/types'
import { useGuests } from './lib/useGuests'
import type { Guest } from './lib/guests'
import { SHAKE_NORMAL, triggerShake } from './scene/shake'
import { icsDataUri, googleCalUrl, type CalEvent } from './lib/calendar'

// ── Dettagli della cena (modifica pure) ──────────────────────
const EVENT = {
  when: 'Domenica · ore 20:00',
  where: 'Casa mia — Via Luna e Sole 130',
}

// Dati per "aggiungi al calendario" — testo pulito, niente volgarità.
const CAL: CalEvent = {
  title: 'Cena tra amici 🍝',
  start: '2026-07-05T20:00:00',
  end: '2026-07-05T23:00:00',
  location: 'Via Luna e Sole 130',
  details: 'Ci vediamo per cena! Porta la fame.',
}

export default function App() {
  const [phase, setPhase] = useState<Phase>('intro')
  const [name, setName] = useState('')
  const [answer, setAnswer] = useState<boolean | null>(null)
  // La card "Chi sei?" compare verso la fine del fly-in, non subito.
  const [showIntroCard, setShowIntroCard] = useState(false)
  // Lista ospiti condivisa (Supabase o fallback locale).
  const { coming, skipping, add } = useGuests()
  // Modal "chi viene?" (mette la camera in orbita larga sul ballo).
  const [showGuests, setShowGuests] = useState(false)
  // Lampo a schermo (rosso = errore, red-long = 2s per il No).
  type FlashKind = 'red' | 'red-long'
  const [flash, setFlash] = useState<{ n: number; kind: FlashKind }>({
    n: 0,
    kind: 'red',
  })
  const doFlash = (kind: FlashKind) => setFlash((f) => ({ n: f.n + 1, kind }))
  // Blocco anti doppio-tap sulla risposta (ref = guardia immediata).
  const lockedRef = useRef(false)
  const [locked, setLocked] = useState(false)

  // ── Modalità dev camera (OrbitControls + HUD) ──
  const [dev, setDev] = useState(
    () => new URLSearchParams(window.location.search).has('cam'),
  )
  const [devDancing, setDevDancing] = useState(false)
  const sampleRef = useRef<CamSample>({
    pos: [...CAM_FACE.pos],
    target: [...CAM_FACE.target],
    fov: CAM_FACE.fov,
  })

  // Mostra la card intro con un ritardo (attende la fine del fly-in).
  useEffect(() => {
    if (phase !== 'intro') return
    setShowIntroCard(false)
    const t = setTimeout(() => setShowIntroCard(true), INTRO_CARD_MS)
    return () => clearTimeout(t)
  }, [phase])

  // Transizioni automatiche dopo i balli.
  useEffect(() => {
    if (phase === 'dance1') {
      const t = setTimeout(() => setPhase('question'), DANCE1_MS)
      return () => clearTimeout(t)
    }
    if (phase === 'dance2') {
      const t = setTimeout(() => setPhase('final'), DANCE2_MS)
      return () => clearTimeout(t)
    }
  }, [phase])

  const submitName = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      // niente nome → shake + lampo rosso
      triggerShake(SHAKE_NORMAL.intensity, SHAKE_NORMAL.duration)
      doFlash('red')
      return
    }
    // nome ok → si va avanti, senza shake né flash
    setPhase('dance1')
  }

  const reply = (free: boolean) => {
    if (lockedRef.current) return // già risposto: ignora tap successivi
    lockedRef.current = true
    setLocked(true)
    setAnswer(free)
    add(name.trim(), free)
    if (free) {
      // Sì → si prosegue, senza shake né flash.
      setPhase('dance2')
    } else {
      // No → rosso e shake che durano e calano in 2s, poi al messaggio finale.
      triggerShake(0.24, 2000)
      doFlash('red-long')
      setTimeout(() => setPhase('final'), 2000)
    }
  }

  const restart = () => {
    triggerShake(SHAKE_NORMAL.intensity, SHAKE_NORMAL.duration)
    lockedRef.current = false
    setLocked(false)
    setName('')
    setAnswer(null)
    setPhase('intro')
  }

  const openGuests = () => {
    triggerShake(SHAKE_NORMAL.intensity, SHAKE_NORMAL.duration)
    setShowGuests(true)
  }
  const closeGuests = () => {
    triggerShake(SHAKE_NORMAL.intensity, SHAKE_NORMAL.duration)
    setShowGuests(false)
  }

  return (
    <main className="relative h-full w-full">
      <Scene
        phase={phase}
        showGuests={showGuests}
        dev={dev}
        devDancing={devDancing}
        sampleRef={sampleRef}
      />

      {/* Lampo a schermo: rosso (no nome), rosso lungo 2s (No) */}
      {flash.n > 0 && (
        <div
          key={flash.n}
          className={`${
            flash.kind === 'red-long' ? 'flash-red-long' : 'flash-red'
          } pointer-events-none fixed inset-0 z-40`}
        />
      )}

      {/* In alto a destra: apri "chi viene?".
          La modalità camera dev resta accessibile via ?cam nell'URL. */}
      {dev ? (
        <button
          onClick={() => setDev(false)}
          className="pointer-events-auto fixed right-3 top-3 z-40 rounded-full bg-white/80 px-3 py-2 text-sm font-medium text-slate-600 shadow-lg shadow-sky-900/10 backdrop-blur-md"
        >
          ✕ Chiudi cam
        </button>
      ) : (
        <button
          onClick={openGuests}
          className="pointer-events-auto fixed right-3 top-3 z-20 rounded-full bg-white/85 px-4 py-2 text-sm font-semibold text-slate-700 shadow-lg shadow-sky-900/10 backdrop-blur-md"
        >
          👀 Chi viene?
        </button>
      )}

      {dev && (
        <CamHud
          sampleRef={sampleRef}
          dancing={devDancing}
          setDancing={setDevDancing}
        />
      )}

      {/* Modal "chi viene?" */}
      {showGuests && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-end justify-center p-5 sm:items-center">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={closeGuests}
          />
          <div className="rise-soft relative w-full max-w-md rounded-3xl border border-white/60 bg-white/85 p-6 shadow-xl shadow-sky-900/10 backdrop-blur-md">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-slate-800">
                Chi viene? 🍝
              </h2>
              <button
                onClick={closeGuests}
                className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-500 hover:bg-slate-200"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <GuestList
                title="OGs 🙌"
                people={coming}
                empty="Ancora nessuno…"
                tone="yes"
              />
              <GuestList
                title="Gays 🐔"
                people={skipping}
                empty="Nessun codardo"
                tone="no"
              />
            </div>
          </div>
        </div>
      )}

      {/* Overlay UI — non blocca il canvas, solo le card sono cliccabili */}
      <div
        className="pointer-events-none fixed inset-0 flex flex-col justify-end p-5 sm:p-8"
        hidden={dev}
      >
        <div className="mx-auto w-full max-w-md">
          {phase === 'intro' && showIntroCard && (
            <Card anim="rise-soft">
              <p className="text-sm font-medium text-sky-500">Ehi tu 👋</p>
              <h1 className="mb-4 text-3xl font-semibold text-slate-800">
                Ricordami, chi cazzo sei?
              </h1>
              <form onSubmit={submitName} className="flex gap-2">
                <input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dai… è facile!"
                  className="min-w-0 flex-1 rounded-full border border-sky-100 bg-sky-50/70 px-4 py-3 text-slate-800 outline-none placeholder:text-slate-400 focus:border-sky-300"
                />
                <Button type="submit">Sono io! →</Button>
              </form>
            </Card>
          )}

          {phase === 'dance1' && (
            <Caption>{name.trim()}? Porco dio che bel nome! 🤌</Caption>
          )}

          {phase === 'question' && (
            <Card>
              <p className="text-sm font-medium text-sky-500">
                Allora {name.trim()},
              </p>
              <h1 className="mb-5 text-3xl font-semibold text-slate-800">
                Dimmi un po’, sei libero domenica a cena?
              </h1>
              <div className="flex gap-3">
                <Button
                  onClick={() => reply(true)}
                  disabled={locked}
                  className="flex-1"
                >
                  Cazzo sì! 🙌
                </Button>
                <Button
                  onClick={() => reply(false)}
                  variant="ghost"
                  disabled={locked}
                  className="flex-1"
                >
                  Na, passo 🖕
                </Button>
              </div>
            </Card>
          )}

          {phase === 'dance2' && <Caption>🎉🎉🎉</Caption>}

          {phase === 'final' && (
            <Card>
              {answer ? (
                <>
                  <h1 className="text-3xl font-semibold text-slate-800">
                    Grande cazzo! Sono già duro 💦
                  </h1>
                  <div className="mt-4 space-y-1 rounded-2xl bg-sky-50 px-4 py-3 text-slate-700">
                    <p>🗓️ {EVENT.when}</p>
                    <p>📍 {EVENT.where}</p>
                  </div>
                  <a
                    href={icsDataUri(CAL)}
                    download="cena.ics"
                    className="pointer-events-auto mt-3 block rounded-full bg-sky-500 py-3 text-center font-semibold text-white shadow-lg shadow-sky-500/30 transition active:scale-95 hover:bg-sky-600"
                  >
                    📅 Aggiungi al calendario
                  </a>
                  <a
                    href={googleCalUrl(CAL)}
                    target="_blank"
                    rel="noreferrer"
                    className="pointer-events-auto mt-2 block text-center text-sm font-medium text-sky-500 hover:text-sky-600"
                  >
                    …o su Google Calendar
                  </a>
                </>
              ) : (
                <>
                  <h1 className="text-3xl font-semibold text-slate-800">
                    Brutta merda, vergognati 😤
                  </h1>
                  <p className="mt-2 text-slate-600">
                    Stai sul cazzo pure a Pocoyo.
                  </p>
                </>
              )}
              <div className="mt-5 grid grid-cols-2 gap-3">
                <GuestList
                  title="OGs 🙌"
                  people={coming}
                  empty="Ancora nessuno…"
                  tone="yes"
                />
                <GuestList
                  title="Gays 🐔"
                  people={skipping}
                  empty="Nessun codardo"
                  tone="no"
                />
              </div>

              <button
                onClick={restart}
                className="pointer-events-auto mt-4 text-sm font-medium text-sky-500 hover:text-sky-600"
              >
                ↺ Ricomincia
              </button>
            </Card>
          )}
        </div>
      </div>
    </main>
  )
}

// ── Piccoli componenti UI ────────────────────────────────────
function Card({
  children,
  anim = 'rise',
}: {
  children: React.ReactNode
  anim?: 'rise' | 'rise-soft'
}) {
  return (
    <div
      className={`${anim} pointer-events-auto rounded-3xl border border-white/60 bg-white/80 p-6 shadow-xl shadow-sky-900/10 backdrop-blur-md`}
    >
      {children}
    </div>
  )
}

function GuestList({
  title,
  people,
  empty,
  tone,
}: {
  title: string
  people: Guest[]
  empty: string
  tone: 'yes' | 'no'
}) {
  const bg = tone === 'yes' ? 'bg-emerald-50' : 'bg-rose-50'
  const dot = tone === 'yes' ? 'text-emerald-500' : 'text-rose-400'
  return (
    <div className={`rounded-2xl ${bg} p-3 text-left`}>
      <p className="mb-1 text-sm font-semibold text-slate-700">
        {title}
        <span className="ml-1 text-slate-400">({people.length})</span>
      </p>
      {people.length === 0 ? (
        <p className="text-xs text-slate-400">{empty}</p>
      ) : (
        <ul className="max-h-28 space-y-0.5 overflow-y-auto text-sm text-slate-600">
          {people.map((p) => (
            <li key={p.id} className="truncate">
              <span className={dot}>•</span> {p.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Caption({ children }: { children: React.ReactNode }) {
  return (
    <div className="rise pointer-events-none mx-auto w-fit rounded-full bg-white/80 px-5 py-2 text-lg font-medium text-slate-700 shadow-lg shadow-sky-900/10 backdrop-blur-md">
      {children}
    </div>
  )
}

function Button({
  children,
  variant = 'solid',
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'solid' | 'ghost'
}) {
  const base =
    'pointer-events-auto rounded-full px-5 py-3 font-semibold transition active:scale-95 disabled:opacity-50 disabled:active:scale-100'
  const styles =
    variant === 'solid'
      ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/30 hover:bg-sky-600'
      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
  return (
    <button className={`${base} ${styles} ${className}`} {...props}>
      {children}
    </button>
  )
}

// ── HUD modalità dev camera ──────────────────────────────────
function CamHud({
  sampleRef,
  dancing,
  setDancing,
}: {
  sampleRef: React.MutableRefObject<CamSample>
  dancing: boolean
  setDancing: (v: boolean) => void
}) {
  const [s, setS] = useState<CamSample>(sampleRef.current)
  const [copied, setCopied] = useState(false)

  // Legge il ref a intervalli (evita re-render a ogni frame).
  useEffect(() => {
    const id = setInterval(() => setS({ ...sampleRef.current }), 120)
    return () => clearInterval(id)
  }, [sampleRef])

  const f = (n: number) => n.toFixed(2)
  const arr = (a: [number, number, number]) =>
    `[${f(a[0])}, ${f(a[1])}, ${f(a[2])}]`

  const snippet =
    `target: ${arr(s.target)} as [number, number, number],\n` +
    `pos: ${arr(s.pos)} as [number, number, number],\n` +
    `fov: ${Math.round(s.fov)},`

  const copy = async () => {
    await navigator.clipboard.writeText(snippet)
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }

  return (
    <div className="pointer-events-auto fixed left-3 top-3 z-20 w-[260px] rounded-2xl bg-slate-900/85 p-3 font-mono text-xs text-slate-100 shadow-xl backdrop-blur-md">
      <div className="mb-2 flex items-center justify-between font-sans">
        <span className="font-semibold">🎥 Camera dev</span>
        <button
          onClick={() => setDancing(!dancing)}
          className={`rounded-full px-2 py-1 text-[11px] font-medium ${
            dancing ? 'bg-pink-500 text-white' : 'bg-slate-700 text-slate-200'
          }`}
        >
          {dancing ? 'ballo 🕺' : 'static 🧍'}
        </button>
      </div>
      <pre className="whitespace-pre-wrap leading-relaxed text-sky-200">
        {snippet}
      </pre>
      <button
        onClick={copy}
        className="mt-2 w-full rounded-lg bg-sky-500 py-2 font-sans font-semibold text-white transition hover:bg-sky-600"
      >
        {copied ? '✓ Copiato' : 'Copia'}
      </button>
      <p className="mt-2 font-sans text-[10px] leading-snug text-slate-400">
        Orbita/zooma/panna per inquadrare. Metti “static” per il primo
        piano sul viso (CAM_FACE), “ballo” per la figura intera (CAM_FULL).
      </p>
    </div>
  )
}
