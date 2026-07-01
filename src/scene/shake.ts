// Camera shake condiviso: le UI chiamano triggerShake, CameraRig legge
// l'offset ogni frame e lo somma alla posizione della camera.

type ShakeState = { start: number; duration: number; intensity: number } | null

let active: ShakeState = null
// Shake continuo che non si ferma (intensità 0 = spento). Per la "punizione" del No.
let continuous = 0

export function setContinuousShake(intensity: number) {
  continuous = intensity
}

/** Preset: pressione normale di un bottone. */
export const SHAKE_NORMAL = { intensity: 0.12, duration: 300 }
/** Preset: risposta Sì/No (più forte e più lungo). */
export const SHAKE_STRONG = { intensity: 0.26, duration: 650 }

export function triggerShake(intensity: number, duration: number) {
  active = { start: performance.now(), duration, intensity }
}

/** Offset [x,y,z] per il frame corrente, o null se nessuno shake attivo. */
export function shakeOffset(now: number): [number, number, number] | null {
  let amp = continuous
  if (active) {
    const p = (now - active.start) / active.duration
    if (p >= 1) {
      active = null
    } else {
      const decay = (1 - p) * (1 - p) // ease-out quadratico
      amp += active.intensity * decay
    }
  }
  if (amp <= 0) return null
  return [
    (Math.random() * 2 - 1) * amp,
    (Math.random() * 2 - 1) * amp,
    (Math.random() * 2 - 1) * amp,
  ]
}
