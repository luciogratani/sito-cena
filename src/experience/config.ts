// ─────────────────────────────────────────────────────────────
//  CONFIG — regola qui tutta l'esperienza senza toccare la logica
// ─────────────────────────────────────────────────────────────

/** File del modello dentro /public */
export const MODEL_URL = '/pocoyo.glb'

/** Nome della clip di ballo presente nel .glb */
export const DANCE_CLIP = 'Dance04'

/**
 * Il modello viene normalizzato: piedi a y=0, centrato su x/z,
 * altezza scalata a MODEL_HEIGHT unità. Così le camere qui sotto
 * sono prevedibili a prescindere dalla scala originale del file.
 */
export const MODEL_HEIGHT = 2

/**
 * Rotazione del modello sull'asse Y (radianti) per farlo guardare
 * verso la camera. Se Pocoyo ti dà le spalle, metti Math.PI.
 */
export const MODEL_YAW = 0

type Vec3 = [number, number, number]

// ── PRIMO PIANO SUL VISO (static) ────────────────────────────
// Usato nell'intro (stato stabile) e nella domanda "sei libero?".
// Attorno a questa posa la camera fa una micro-oscillazione.
export const CAM_FACE = {
  target: [0.01, 1.29, -0.29] as Vec3,
  pos: [-0.09, 2.76, -2.72] as Vec3,
  fov: 32,
  orbit: 0.06, // ampiezza micro-rotazione orizzontale (radianti)
  tilt: 0.025, // ampiezza micro-oscillazione verticale (unità)
  speed: 0.5, // velocità del movimento dolce
}

// ── FLY-IN INIZIALE ──────────────────────────────────────────
// La camera parte da qui (lontano/alto) e vola verso CAM_FACE.
export const CAM_INTRO_START: Vec3 = [-0.42, 25.28, -5.4]

// ── BALLO (figura intera) ────────────────────────────────────
// La camera fa uno sweep avanti-indietro tra posA e posB,
// mantenendo lo stesso target (il corpo che balla).
export const CAM_DANCE = {
  target: [0.2, 1.22, -0.19] as Vec3,
  posA: [-4.19, 0.18, 4.84] as Vec3,
  posB: [4.16, 2.13, -5.59] as Vec3,
  fov: 32,
  speed: 0.5, // velocità dello sweep A↔B
}

// ── VISTA "CHI VIENE?" (orbita larga) ────────────────────────
// Camera che ruota attorno a Pocoyo che balla, da più lontano.
export const CAM_GUESTS = {
  target: [0.2, 1.1, -0.19] as Vec3,
  radius: 8.5, // distanza orizzontale dall'asse del corpo
  height: 2.8, // altezza assoluta della camera
  speed: 0.35, // velocità dell'orbita
  fov: 34,
}

/**
 * Allontanamento globale della camera su tutte le pose (mobile-first:
 * in verticale il soggetto risulta più vicino). 1 = invariato, >1 = più
 * lontano. Applicato a face, dance e guests.
 */
export const CAM_PULLBACK = 1.18

/** Reattività delle transizioni di camera (più alto = più rapido) */
export const CAM_DAMP = 2.4

/**
 * Smorzamento dedicato al fly-in iniziale (fase intro): più basso =
 * discesa più lenta/cinematografica. Impostato a CAM_DAMP/1.5 così
 * l'intro dura ~il 50% in più rispetto alle altre transizioni.
 */
export const CAM_INTRO_DAMP = CAM_DAMP / 1.5

// ── Tempi del flow (ms) ──────────────────────────────────────
/**
 * Ritardo prima di mostrare la card "Chi sei?": la facciamo comparire
 * verso la fine del fly-in iniziale, non subito.
 */
export const INTRO_CARD_MS = 1700
/** Durata del primo ballo prima della domanda "sei libero?" */
export const DANCE1_MS = 2600
/** Durata del ballo finale prima del messaggio conclusivo */
export const DANCE2_MS = 3600
