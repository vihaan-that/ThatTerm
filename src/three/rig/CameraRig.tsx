import { PerspectiveCamera } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import { MathUtils, Vector3 } from 'three';
import { useIssueStore } from '../../state/issueStore';
import { FRAME, SPOTS, stageShape } from '../scenes/stageLayout';

const FOV = 45;
const HALF_VIEW = Math.tan(MathUtils.degToRad(FOV / 2));

/** Radians. Past these the cutouts show their edges and the book its underside. */
const MAX_YAW = 0.65;
const MIN_PITCH = -0.1;
const MAX_PITCH = 0.5;

/** Drag to orbit, move the pointer to lean, select an object to swoop to it. */
function StageMotion() {
  const canvas = useThree((s) => s.gl.domElement);
  const drag = useRef({ yaw: 0, pitch: 0.12 });
  const [{ goal, target, lookAt, canHover }] = useState(() => ({
    goal: new Vector3(),
    target: new Vector3(),
    lookAt: new Vector3(...FRAME.wide.center),
    // A finger leaves the pointer where it last tapped, which would hold the lean.
    canHover: matchMedia('(hover: hover)').matches,
  }));

  useEffect(() => {
    let last: PointerEvent | null = null;
    const start = (e: PointerEvent) => {
      if (e.isPrimary && !useIssueStore.getState().selectedId) last = e;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== last?.pointerId) return;
      const { yaw, pitch } = drag.current;
      drag.current = {
        yaw: MathUtils.clamp(
          yaw - (e.clientX - last.clientX) * 0.005,
          -MAX_YAW,
          MAX_YAW,
        ),
        pitch: MathUtils.clamp(
          pitch + (e.clientY - last.clientY) * 0.004,
          MIN_PITCH,
          MAX_PITCH,
        ),
      };
      last = e;
    };
    const stop = () => {
      last = null;
    };

    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', start);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => {
      canvas.style.touchAction = '';
      canvas.removeEventListener('pointerdown', start);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
  }, [canvas]);

  useFrame(({ camera, pointer, size }, delta) => {
    const shape = stageShape(size);
    const aspect = size.width / size.height;
    const { selectedId } = useIssueStore.getState();

    if (selectedId) {
      const spot = SPOTS[selectedId];
      target.set(...spot[shape]);
      goal.copy(target);
      goal.z += (spot.size * 2.2) / Math.min(1, aspect);
    } else {
      const { center, halfWidth, halfHeight } = FRAME[shape];
      const distance = Math.max(halfHeight, halfWidth / aspect) / HALF_VIEW;
      const yaw = drag.current.yaw + (canHover ? pointer.x * 0.12 : 0);
      const pitch = drag.current.pitch + (canHover ? pointer.y * 0.06 : 0);
      target.set(...center);
      goal
        .setFromSphericalCoords(distance, Math.PI / 2 - pitch, yaw)
        .add(target);
    }

    const ease = 1 - Math.exp(-4 * delta);
    camera.position.lerp(goal, ease);
    camera.lookAt(lookAt.lerp(target, ease));
  });

  return null;
}

/** A new camera per view: the cover's stays put, the stage's starts close and pulls back. */
export function CameraRig() {
  const view = useIssueStore((s) => s.view);

  return (
    <>
      <PerspectiveCamera
        key={view}
        makeDefault
        fov={FOV}
        far={100}
        position={view === 'cover' ? [0, 0, 5] : [0, 0.5, 5]}
      />
      {view === 'stage' && <StageMotion />}
    </>
  );
}
