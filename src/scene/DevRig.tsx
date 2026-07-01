import type { ComponentRef, MutableRefObject } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { CAM_FACE } from '../experience/config'

type OrbitControlsRef = ComponentRef<typeof OrbitControls>

export type CamSample = {
  pos: [number, number, number]
  target: [number, number, number]
  fov: number
}

/**
 * Modalità dev: OrbitControls per posizionare la camera a mano.
 * Ogni frame scrive posizione/target/fov correnti dentro `sampleRef`,
 * che l'HUD legge per mostrarli e copiarli.
 */
export function DevRig({
  sampleRef,
}: {
  sampleRef: MutableRefObject<CamSample>
}) {
  const controls = useRef<OrbitControlsRef>(null)

  useFrame(({ camera }) => {
    const c = controls.current
    sampleRef.current = {
      pos: [camera.position.x, camera.position.y, camera.position.z],
      target: c ? [c.target.x, c.target.y, c.target.z] : [0, 0, 0],
      fov: 'fov' in camera ? (camera.fov as number) : 0,
    }
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      target={CAM_FACE.target}
    />
  )
}
