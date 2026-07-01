import { useEffect, useMemo, useRef } from 'react'
import { useGLTF, useAnimations } from '@react-three/drei'
import { Box3, Group, Vector3 } from 'three'
import {
  DANCE_CLIP,
  MODEL_HEIGHT,
  MODEL_URL,
  MODEL_YAW,
} from '../experience/config'

type Props = {
  dancing: boolean
}

/**
 * Carica il .glb, lo normalizza (piedi a y=0, centrato, altezza fissa)
 * e fa partire/fermare la clip di ballo in base a `dancing`.
 * Da fermo resta nella posa statica (bind pose).
 */
export function Pocoyo({ dancing }: Props) {
  const root = useRef<Group>(null)
  const { scene, animations } = useGLTF(MODEL_URL)
  const { actions } = useAnimations(animations, root)

  // Calcola scala e offset una sola volta per centrare/appoggiare il modello.
  const { scale, offset } = useMemo(() => {
    const box = new Box3().setFromObject(scene)
    const size = box.getSize(new Vector3())
    const center = box.getCenter(new Vector3())
    const s = MODEL_HEIGHT / size.y
    return {
      scale: s,
      offset: [
        -center.x * s,
        -box.min.y * s, // piedi a y=0
        -center.z * s,
      ] as [number, number, number],
    }
  }, [scene])

  useEffect(() => {
    const action = actions[DANCE_CLIP]
    if (!action) return
    if (dancing) {
      action.reset().fadeIn(0.3).play()
    } else {
      action.fadeOut(0.4)
    }
    return () => {
      action.fadeOut(0.2)
    }
  }, [dancing, actions])

  return (
    <group ref={root} rotation={[0, MODEL_YAW, 0]}>
      <primitive object={scene} scale={scale} position={offset} />
    </group>
  )
}

useGLTF.preload(MODEL_URL)
