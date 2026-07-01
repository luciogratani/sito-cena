// Genera link "aggiungi al calendario" senza backend.
// Le date locali "floating" (senza Z) vanno bene per una cena in loco.

export type CalEvent = {
  title: string
  start: string // ISO locale, es. '2026-07-05T20:00:00'
  end: string
  location: string
  details: string
}

// '2026-07-05T20:00:00' -> '20260705T200000'
const fmt = (iso: string) => iso.replace(/[-:]/g, '').replace(/\.\d+/, '')

/** Data URI .ics scaricabile (Apple Calendar, Google, Outlook…). */
export function icsDataUri(e: CalEvent): string {
  const stamp = fmt(new Date().toISOString().slice(0, 19))
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//sito-cena//IT',
    'BEGIN:VEVENT',
    `UID:${stamp}-cena@sito-cena`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${fmt(e.start)}`,
    `DTEND:${fmt(e.end)}`,
    `SUMMARY:${e.title}`,
    `LOCATION:${e.location}`,
    `DESCRIPTION:${e.details}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`
}

/** Link "aggiungi a Google Calendar". */
export function googleCalUrl(e: CalEvent): string {
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.title,
    dates: `${fmt(e.start)}/${fmt(e.end)}`,
    location: e.location,
    details: e.details,
    ctz: 'Europe/Rome',
  })
  return `https://calendar.google.com/calendar/render?${p.toString()}`
}
