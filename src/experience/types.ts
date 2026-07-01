/** Modalità di inquadratura della camera durante l'esperienza. */
export type CamMode = 'face' | 'dance' | 'guests'

export type Phase =
  | 'intro' // static, primo piano faccia, chiede "chi sei?"
  | 'dance1' // ballo breve dopo il nome
  | 'question' // static, primo piano, "sei libero domenica?"
  | 'dance2' // ballo dopo la risposta
  | 'final' // messaggio conclusivo (continua a ballare)

/** Nelle fasi di ballo la camera inquadra la figura intera. */
export const isDancing = (p: Phase): boolean =>
  p === 'dance1' || p === 'dance2' || p === 'final'
