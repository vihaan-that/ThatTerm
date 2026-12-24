import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef, useState } from 'react';
import {
  MathUtils,
  Vector2,
  Vector3,
  type Curve,
  type ShaderMaterial,
} from 'three';
import { useIssueStore, type QualityTier } from '../../state/issueStore';
import { PALETTE } from '../palette';

const COUNT: Record<QualityTier, number> = {
  high: 2500,
  mid: 1200,
  low: 400,
  print: 0,
};

const CLUSTERS_PER_CURVE = 12;
const CLUSTER_RADIUS = 0.32;
export const MIN_RADIUS = 0.012;
export const MAX_RADIUS = 0.09;

/** Seeded, so the krackle looks the same on every visit. */
export function layoutKrackle(curves: Curve<Vector3>[], count: number) {
  const matrices = new Float32Array(count * 16);
  const tangents = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const random = MathUtils.seededRandom;
  const point = new Vector3();
  const tangent = new Vector3();
  random(1);

  for (let i = 0; i < count; i++) {
    const curve = curves[i % curves.length];
    const cluster = Math.floor(random() * CLUSTERS_PER_CURVE);
    const t = (cluster + 0.5 + (random() - random()) * 0.5) / CLUSTERS_PER_CURVE;
    curve.getPointAt(t, point);
    curve.getTangentAt(t, tangent);

    // Power law: many specks, a few big dots.
    const radius = Math.min(
      MAX_RADIUS,
      MIN_RADIUS * (1 - random()) ** (-1 / 1.8),
    );
    const angle = random() * Math.PI * 2;
    // Big dots sit near the middle of their cluster.
    const reach = CLUSTER_RADIUS * random() * (1 - (0.6 * radius) / MAX_RADIUS);

    const m = i * 16;
    matrices[m] = matrices[m + 5] = matrices[m + 10] = radius;
    matrices[m + 12] = point.x + Math.cos(angle) * reach;
    matrices[m + 13] = point.y + Math.sin(angle) * reach;
    matrices[m + 14] = point.z + (random() - 0.5) * 0.2;
    matrices[m + 15] = 1;
    tangent.toArray(tangents, i * 3);
    seeds[i] = random();
  }
  return { matrices, tangents, seeds };
}

const vertexShader = /* glsl */ `
#include <common>
attribute vec3 aTangent;
attribute float aSeed;
uniform float uTime;
uniform vec2 uPointer;
uniform vec2 uResolution;
varying vec2 vDisc;
varying float vSeed;

void main() {
  vDisc = position.xy;
  vSeed = aSeed;
  float phase = aSeed * PI2;

  vec3 center = instanceMatrix[3].xyz + aTangent * sin(uTime * 0.3 + phase) * 0.12;
  float pulse = 1.0 + 0.14 * sin(uTime * PI2 / 4.0 + phase);
  float radius = instanceMatrix[0].x * length(modelViewMatrix[0].xyz) * pulse;

  // Billboard: the disc is added in view space.
  vec4 centerView = modelViewMatrix * vec4(center, 1.0);
  vec4 centerClip = projectionMatrix * centerView;
  gl_Position = projectionMatrix * (centerView + vec4(position.xy * radius, 0.0, 0.0));

  // Pushed up to 40px away from a pointer closer than 120px.
  vec2 away = (centerClip.xy / centerClip.w - uPointer) * uResolution * 0.5;
  float distancePx = max(length(away), 0.001);
  float push = 40.0 * (1.0 - smoothstep(0.0, 120.0, distancePx));
  gl_Position.xy += away / distancePx * push * 2.0 / uResolution * gl_Position.w;
}
`;

const fragmentShader = /* glsl */ `
uniform vec3 uInk;
uniform vec3 uRimA;
uniform vec3 uRimB;
varying vec2 vDisc;
varying float vSeed;

void main() {
  float d = length(vDisc);
  float aa = fwidth(d);
  float disc = 1.0 - smoothstep(1.0 - aa, 1.0, d);
  float core = 1.0 - smoothstep(0.84 - aa, 0.84, d);
  vec3 rim = mix(uRimA, uRimB, step(0.7, vSeed));
  gl_FragColor = vec4(mix(rim, uInk, core), disc);
  #include <colorspace_fragment>
}
`;

/** Kirby krackle along energy curves. Keep `curves` stable: a new array rebuilds the field. */
export function Krackle({ curves }: { curves: Curve<Vector3>[] }) {
  const count = COUNT[useIssueStore((s) => s.qualityTier)];
  const theme = useIssueStore((s) => s.theme);
  const size = useThree((s) => s.size);
  const material = useRef<ShaderMaterial>(null);
  // Starts off screen, so nothing is pushed before the pointer first moves.
  const [pointer] = useState(() => new Vector2(9, 9));

  const { matrices, tangents, seeds } = useMemo(
    () => layoutKrackle(curves, count),
    [curves, count],
  );

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: pointer },
      uResolution: { value: new Vector2(size.width, size.height) },
      uInk: { value: PALETTE[theme].line },
      uRimA: { value: PALETTE[theme].highlight },
      uRimB: { value: PALETTE[theme].surface },
    }),
    [pointer, size.width, size.height, theme],
  );

  useFrame((state, delta) => {
    if (!material.current) return;
    // R3F copies each uniform, so numbers must be set on the material.
    material.current.uniforms.uTime.value = state.clock.elapsedTime;
    if (state.pointer.x || state.pointer.y) {
      pointer.lerp(state.pointer, 1 - Math.exp(-8 * delta));
    }
  });

  if (count === 0) return null;

  return (
    <instancedMesh
      key={count}
      args={[undefined, undefined, count]}
      frustumCulled={false}
    >
      <instancedBufferAttribute attach="instanceMatrix" args={[matrices, 16]} />
      <planeGeometry args={[2, 2]}>
        <instancedBufferAttribute
          attach="attributes-aTangent"
          args={[tangents, 3]}
        />
        <instancedBufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </planeGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
      />
    </instancedMesh>
  );
}
