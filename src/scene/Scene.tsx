import { Suspense } from 'react'
import type { MutableRefObject } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment } from '@react-three/drei'
import { CAM_FACE, CAM_INTRO_START } from '../experience/config'
import type { CamMode, Phase } from '../experience/types'
import { isDancing } from '../experience/types'
import { Pocoyo } from './Pocoyo'
import { CameraRig } from './CameraRig'
import { DevRig, type CamSample } from './DevRig'

type Props = {
  phase: Phase
  showGuests: boolean
  dev: boolean
  devDancing: boolean
  sampleRef: MutableRefObject<CamSample>
}

export function Scene({
  phase,
  showGuests,
  dev,
  devDancing,
  sampleRef,
}: Props) {
  const mode: CamMode = showGuests
    ? 'guests'
    : isDancing(phase)
      ? 'dance'
      : 'face'
  const dancing = dev ? devDancing : mode !== 'face'

  return (
    <Canvas
      className="!fixed inset-0"
      dpr={[1, 2]}
      camera={{
        position: CAM_INTRO_START,
        fov: CAM_FACE.fov,
        near: 0.1,
        far: 100,
      }}
    >
      <color attach="background" args={['#cfeaff']} />
      <fog attach="fog" args={['#cfeaff', 14, 34]} />

      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 6, 4]} intensity={1.6} castShadow />
      <directionalLight position={[-4, 2, -2]} intensity={0.4} />

      <Suspense fallback={null}>
        <Pocoyo dancing={dancing} />
        <ContactShadows
          position={[0, 0, 0]}
          opacity={0.35}
          scale={8}
          blur={2.5}
          far={4}
          color="#2a6f97"
        />
        <Environment preset="city" />
      </Suspense>

      {dev ? (
        <DevRig sampleRef={sampleRef} />
      ) : (
        <CameraRig mode={mode} intro={phase === 'intro' && !showGuests} />
      )}
    </Canvas>
  )
}
