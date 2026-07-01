import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import {
  CAM_DAMP,
  CAM_DANCE,
  CAM_FACE,
  CAM_GUESTS,
  CAM_INTRO_DAMP,
  CAM_INTRO_START,
  CAM_PULLBACK,
} from '../experience/config'
import type { CamMode } from '../experience/types'
import { shakeOffset } from './shake'

const _pos = new Vector3()
const _b = new Vector3()
const _target = new Vector3()

/**
 * Controlla la camera senza input utente, in base alla modalità:
 *  · face   → primo piano sul viso con micro-oscillazione (fly-in in intro)
 *  · dance  → sweep dolce tra CAM_DANCE.posA e posB
 *  · guests → orbita larga attorno a Pocoyo che balla (vista "chi viene?")
 * Somma inoltre l'eventuale camera-shake attivo.
 */
export function CameraRig({ mode, intro }: { mode: CamMode; intro: boolean }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const base = useRef(new Vector3(...CAM_INTRO_START))
  const lookAt = useRef(new Vector3(...CAM_FACE.target))

  useFrame((_, delta) => {
    const t = performance.now() / 1000
    const damp = intro ? CAM_INTRO_DAMP : CAM_DAMP
    let fov: number

    if (mode === 'guests') {
      _target.set(...CAM_GUESTS.target)
      const ang = t * CAM_GUESTS.speed
      const radius = CAM_GUESTS.radius * CAM_PULLBACK
      _pos.set(
        CAM_GUESTS.target[0] + Math.sin(ang) * radius,
        CAM_GUESTS.height,
        CAM_GUESTS.target[2] + Math.cos(ang) * radius,
      )
      fov = CAM_GUESTS.fov
    } else if (mode === 'dance') {
      const k = (Math.sin(t * CAM_DANCE.speed) + 1) / 2
      _pos.set(...CAM_DANCE.posA).lerp(_b.set(...CAM_DANCE.posB), k)
      _target.set(...CAM_DANCE.target)
      // Allontana la camera dal target mantenendo la direzione.
      _pos.sub(_target).multiplyScalar(CAM_PULLBACK).add(_target)
      fov = CAM_DANCE.fov
    } else {
      _target.set(...CAM_FACE.target)
      const dx = (CAM_FACE.pos[0] - CAM_FACE.target[0]) * CAM_PULLBACK
      const dy = (CAM_FACE.pos[1] - CAM_FACE.target[1]) * CAM_PULLBACK
      const dz = (CAM_FACE.pos[2] - CAM_FACE.target[2]) * CAM_PULLBACK
      const a = Math.sin(t * CAM_FACE.speed) * CAM_FACE.orbit
      const cos = Math.cos(a)
      const sin = Math.sin(a)
      _pos.set(
        CAM_FACE.target[0] + dx * cos + dz * sin,
        CAM_FACE.target[1] + dy + Math.sin(t * CAM_FACE.speed * 0.8) * CAM_FACE.tilt,
        CAM_FACE.target[2] - dx * sin + dz * cos,
      )
      fov = CAM_FACE.fov
    }

    // Posizione "base" interpolata (senza shake, per evitare feedback).
    base.current.x = MathUtils.damp(base.current.x, _pos.x, damp, delta)
    base.current.y = MathUtils.damp(base.current.y, _pos.y, damp, delta)
    base.current.z = MathUtils.damp(base.current.z, _pos.z, damp, delta)

    lookAt.current.x = MathUtils.damp(lookAt.current.x, _target.x, damp, delta)
    lookAt.current.y = MathUtils.damp(lookAt.current.y, _target.y, damp, delta)
    lookAt.current.z = MathUtils.damp(lookAt.current.z, _target.z, damp, delta)

    const s = shakeOffset(performance.now())
    camera.position.set(
      base.current.x + (s ? s[0] : 0),
      base.current.y + (s ? s[1] : 0),
      base.current.z + (s ? s[2] : 0),
    )
    camera.lookAt(lookAt.current)

    const nextFov = MathUtils.damp(camera.fov, fov, damp, delta)
    if (Math.abs(nextFov - camera.fov) > 0.001) {
      camera.fov = nextFov
      camera.updateProjectionMatrix()
    }
  })

  return null
}
