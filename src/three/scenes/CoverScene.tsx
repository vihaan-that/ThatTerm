import { useTexture } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import {
  CatmullRomCurve3,
  MathUtils,
  Vector3,
  type Group,
  type ShaderMaterial,
} from 'three';
import { issue } from '../../../content/issue';
import { asset } from '../../lib/basePath';
import { useIssueStore } from '../../state/issueStore';
import { Krackle } from '../krackle/Krackle';
import { PALETTE } from '../palette';

// Native segmented cutout is 779x1125.
const WIDTH = 4 * (779 / 1125);
const HEIGHT = 4;

const curve = (...points: [number, number, number][]) =>
  new CatmullRomCurve3(points.map((p) => new Vector3(...p)));

/** Up both sides of the figure, behind the cover, and across the front. Clear of the face. */
const ENERGY = [
  curve([-1.7, -2, 0.3], [-1.45, -0.7, 0.4], [-1.3, 0.5, 0.4], [-0.95, 1.5, 0.45], [-1.4, 2.1, 0.3]),
  curve([1.6, -2, 0.3], [1.3, -0.8, 0.4], [1.2, 0.3, 0.45], [1.55, 1.2, 0.35], [1.2, 2.1, 0.3]),
  curve([-3.3, -1.2, -0.9], [-1.9, 1.6, -0.7], [0, 2.2, -0.9], [1.9, 1.5, -0.7], [3.3, -0.9, -0.9]),
  curve([-2.6, -1.8, 0.6], [-0.8, -2, 0.8], [0.8, -1.95, 0.8], [2.6, -1.6, 0.6]),
];

// shortcut: the relief is an ellipse over the figure, swap in the depth map (spec A02) when it exists.
const vertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  float relief = 1.0 - smoothstep(0.0, 1.0, length((uv - vec2(0.5, 0.45)) / vec2(0.5, 0.65)));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position + vec3(0.0, 0.0, 0.5 * relief), 1.0);
}
`;

const fragmentShader = /* glsl */ `
uniform sampler2D uMap;
uniform float uFlash;
uniform float uZine;
uniform vec3 uPaper;
uniform vec3 uShade;
uniform vec3 uHighlight;
varying vec2 vUv;

void main() {
  // Transparent cutout over the cobalt/zine sky.
  vec4 art = texture2D(uMap, vUv);
  if (art.a < 0.05) discard;
  float warmth = art.r - art.b;
  float warm = smoothstep(0.35, 0.6, warmth);
  float bolt = smoothstep(0.85, 0.95, art.g) * smoothstep(0.1, 0.3, warmth);

  // Zine: a high-contrast photocopy with a pink second plate.
  float grey = smoothstep(0.15, 0.8, dot(art.rgb, vec3(0.299, 0.587, 0.114)));
  vec3 copy = pow(grey, 2.2) * mix(uPaper, uShade, warm);
  vec3 color = mix(sRGBTransferEOTF(art).rgb, copy, uZine);

  // Subtle voltage flare on the highlights.
  color += uHighlight * uFlash * (0.18 * warm * art.g + 0.35 * bolt);

  gl_FragColor = vec4(color, art.a);
  #include <colorspace_fragment>
}
`;

const haloVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const haloFragment = /* glsl */ `
uniform vec3 uField;
uniform vec3 uHalo;
uniform vec3 uShade;
uniform float uZine;
varying vec2 vUv;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 p = vUv - vec2(0.5, 0.48);
  float dist = length(vec2(p.x * 1.25, p.y));
  float angle = atan(p.y, p.x);

  // Keep the exact same starburst halo shape, just mattified with Ben-Day dots + paper tooth.
  float rays = 0.5 + 0.5 * sin(angle * 14.0);
  float halo = smoothstep(0.52, 0.05, dist) * (0.78 + 0.22 * rays);

  // Fine 45-degree Ben-Day dot screen to break up digital gradient gloss.
  vec2 grid = mat2(0.7071, -0.7071, 0.7071, 0.7071) * (gl_FragCoord.xy / 6.5);
  float dotMask = 1.0 - step(halo * 0.78, length(fract(grid) - 0.5));
  float grain = (hash21(floor(gl_FragCoord.xy * 0.85)) - 0.5) * 0.05;

  // Matte Punk: deep ink black outer -> muted matte purple halftone halo.
  vec3 punkInk = vec3(0.01, 0.005, 0.025);
  vec3 punkMid = uHalo * 0.65;
  vec3 punkBg = mix(punkInk, mix(punkMid, uHalo * 0.9, halo), dotMask);
  punkBg = clamp(punkBg + grain * (0.3 + 0.7 * dotMask), 0.0, 1.0);

  // Matte Zine reverse: #FAFAF7 paper -> pink/toner halftone halo.
  vec3 zineBg = mix(uField, mix(uShade, vec3(0.0), halo * 0.35), dotMask * halo * 0.55);
  zineBg = clamp(zineBg + grain * 0.5, 0.0, 1.0);

  gl_FragColor = vec4(mix(punkBg, zineBg, uZine), 1.0);
  #include <colorspace_fragment>
}
`;

/** A double flicker that fades within half a second. */
const flash = (t: number) =>
  t < 0 ? 0 : Math.exp(-10 * t) + (t > 0.15 ? 0.6 * Math.exp(-10 * (t - 0.15)) : 0);

/** The issue #1 cover. Render it at the scene root: it sets the background. */
export function CoverScene() {
  const theme = useIssueStore((s) => s.theme);
  const viewport = useThree((s) => s.viewport);
  const gl = useThree((s) => s.gl);
  const map = useTexture(asset(issue.cover.art.src));
  map.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
  const stage = useRef<Group>(null);
  const material = useRef<ShaderMaterial>(null);
  const strikeAt = useRef(2.5);

  const uniforms = useMemo(
    () => ({
      uMap: { value: map },
      uFlash: { value: 0 },
      uZine: { value: theme === 'zine' ? 1 : 0 },
      uPaper: { value: PALETTE[theme].surface },
      uShade: { value: PALETTE[theme].shade },
      uHighlight: { value: PALETTE[theme].highlight },
    }),
    [map, theme],
  );

  useFrame(({ clock, pointer }, delta) => {
    if (!stage.current || !material.current) return;
    const { rotation } = stage.current;
    rotation.y = MathUtils.damp(rotation.y, pointer.x * 0.08, 4, delta);
    rotation.x = MathUtils.damp(rotation.x, -pointer.y * 0.06, 4, delta);

    const sinceStrike = clock.elapsedTime - strikeAt.current;
    material.current.uniforms.uFlash.value = flash(sinceStrike);
    // 2.5 to 6 seconds from one strike to the next.
    if (sinceStrike > 0.8) {
      strikeAt.current = clock.elapsedTime + MathUtils.randFloat(1.7, 5.2);
    }
  });

  const haloUniforms = useMemo(
    () => ({
      uField: { value: PALETTE[theme].field },
      uHalo: { value: new Vector3(0.29, 0.07, 0.42) },
      uShade: { value: PALETTE[theme].shade },
      uZine: { value: theme === 'zine' ? 1 : 0 },
    }),
    [theme],
  );

  const fit = Math.min(viewport.width / WIDTH, viewport.height / HEIGHT) * 0.88;

  return (
    <>
      <color attach="background" args={[theme === 'punk' ? '#04020B' : PALETTE[theme].field]} />
      <mesh position={[0, 0, -2]}>
        <planeGeometry args={[viewport.width * 3, viewport.height * 3]} />
        <shaderMaterial
          depthWrite={false}
          uniforms={haloUniforms}
          vertexShader={haloVertex}
          fragmentShader={haloFragment}
        />
      </mesh>
      <group ref={stage} scale={fit} position={[0, -0.18, 0]}>
        <mesh>
          <planeGeometry args={[WIDTH, HEIGHT, 48, 64]} />
          <shaderMaterial
            ref={material}
            transparent
            depthWrite={false}
            uniforms={uniforms}
            vertexShader={vertexShader}
            fragmentShader={fragmentShader}
          />
        </mesh>
        <Krackle curves={ENERGY} />
      </group>
    </>
  );
}
