import { useTexture } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  CatmullRomCurve3,
  MathUtils,
  Vector3,
  type Group,
  type Mesh,
  type ShaderMaterial,
  type Texture,
} from 'three';
import { issue } from '../../../content/issue';
import { asset } from '../../lib/basePath';
import { useIssueStore } from '../../state/issueStore';
import { Krackle } from '../krackle/Krackle';
import { PALETTE } from '../palette';
import { stageShape } from './stageLayout';

// Native segmented cutout is 779x1125.
const WIDTH = 4 * (779 / 1125);
const HEIGHT = 4;

/** Portrait: pixels kept for the lettering above and below. <CoverArt> uses the same numbers. */
const INSET_TOP = 110;
const INSET_BOTTOM = 180;

/** The guitar pick he's holding out, on top of the hand's relief. */
const PICK = [-0.8, -1.57, 0.8] as const;

const curve = (...points: [number, number, number][]) =>
  new CatmullRomCurve3(points.map((p) => new Vector3(...p)));

/** Up both sides of the figure, behind the cover, and across the front. Clear of the face. */
const ENERGY = [
  curve([-1.7, -2, 0.3], [-1.45, -0.7, 0.4], [-1.3, 0.5, 0.4], [-0.95, 1.5, 0.45], [-1.4, 2.1, 0.3]),
  curve([1.6, -2, 0.3], [1.3, -0.8, 0.4], [1.2, 0.3, 0.45], [1.55, 1.2, 0.35], [1.2, 2.1, 0.3]),
  curve([-3.3, -1.2, -0.9], [-1.9, 1.6, -0.7], [0, 2.2, -0.9], [1.9, 1.5, -0.7], [3.3, -0.9, -0.9]),
  curve([-2.6, -1.8, 0.6], [-0.8, -2, 0.8], [0.8, -1.95, 0.8], [2.6, -1.6, 0.6]),
  // Around the pick, open where the forearm comes in.
  curve([-0.89, -1.08, 0.8], [-1.27, -1.4, 0.8], [-1.21, -1.86, 0.8], [-0.8, -2.05, 0.8], [-0.37, -1.82, 0.8]),
];

// shortcut: the relief is hand-placed shapes, swap in the depth map (spec A02) when it exists.
const vertexShader = /* glsl */ `
varying vec2 vUv;

float bump(vec2 center, vec2 radius) {
  return 1.0 - smoothstep(0.0, 1.0, length((uv - center) / radius));
}

void main() {
  vUv = uv;
  float body = bump(vec2(0.5, 0.45), vec2(0.5, 0.65));
  float head = bump(vec2(0.51, 0.67), vec2(0.26, 0.2));

  // The forearm, from the elbow out to the pick. It comes forward along its length.
  vec2 elbow = vec2(0.42, 0.36);
  vec2 forearm = vec2(0.21, 0.11) - elbow;
  float along = clamp(dot(uv - elbow, forearm) / dot(forearm, forearm), 0.0, 1.0);
  float across = length((uv - elbow - forearm * along) * vec2(0.69, 1.0));
  float arm = (1.0 - smoothstep(0.03, 0.17, across)) * mix(0.2, 1.0, along);

  float relief = 0.4 * body + 0.3 * head + 0.75 * arm;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position + vec3(0.0, 0.0, relief), 1.0);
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

/** A spiky burst of Ben-Day dots behind the outstretched hand. */
const burstFragment = /* glsl */ `
uniform vec3 uColor;
varying vec2 vUv;

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float spike = abs(fract(atan(p.y, p.x) / 6.2831853 * 12.0) * 2.0 - 1.0);
  float tone = 1.0 - smoothstep(0.35, 1.0, length(p) / mix(0.55, 1.0, spike));
  vec2 grid = mat2(0.7071, -0.7071, 0.7071, 0.7071) * (gl_FragCoord.xy / 6.5);
  if (length(fract(grid) - 0.5) >= tone * 0.75) discard;
  gl_FragColor = vec4(uColor, 1.0);
  #include <colorspace_fragment>
}
`;

const plainVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

/** Fills the view from 2 units behind the figure: 7/5 of its size there, and a hair over. */
const BACKDROP = 1.42;

const haloFragment = /* glsl */ `
uniform vec3 uField;
uniform vec3 uHalo;
uniform vec3 uShade;
uniform float uZine;
uniform float uAspect;
varying vec2 vUv;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  // Landscape keeps its wide oval. Portrait undoes the plane's stretch, so the burst is a
  // circle, and 1.45 makes it fade as much by the corners as landscape does.
  bool tall = uAspect < 1.0;
  // The halo is laid out on a sheet 3 views across.
  vec2 at = (vUv - 0.5) * ${BACKDROP / 3} + 0.5;
  vec2 p = at - vec2(0.5, tall ? 0.52 : 0.48);
  if (tall) p *= vec2(uAspect, 1.0) * 1.45;
  float dist = length(vec2(tall ? p.x : p.x * 1.25, p.y));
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

/** Colour and halo. Loads nothing, so it never suspends. Render it at the scene root. */
export function CoverBackdrop() {
  const theme = useIssueStore((s) => s.theme);
  const { width, height } = useThree((s) => s.viewport);
  const uniforms = useMemo(
    () => ({
      uField: { value: PALETTE[theme].field },
      uHalo: { value: new Vector3(0.29, 0.07, 0.42) },
      uShade: { value: PALETTE[theme].shade },
      uZine: { value: theme === 'zine' ? 1 : 0 },
      uAspect: { value: width / height },
    }),
    [theme, width, height],
  );

  return (
    <>
      <color attach="background" args={[theme === 'punk' ? '#04020B' : PALETTE[theme].field]} />
      <mesh position={[0, 0, -2]}>
        <planeGeometry args={[width * BACKDROP, height * BACKDROP]} />
        <shaderMaterial
          depthWrite={false}
          uniforms={uniforms}
          vertexShader={plainVertex}
          fragmentShader={haloFragment}
        />
      </mesh>
    </>
  );
}

/** Three.js lowers this to what the GPU can do. */
const sharpen = (map: Texture) => {
  map.anisotropy = 8;
};

/** The issue #1 cover's figure, holding out a pick. Goes in front of <CoverBackdrop>. */
export function CoverScene() {
  const theme = useIssueStore((s) => s.theme);
  const viewport = useThree((s) => s.viewport);
  const size = useThree((s) => s.size);
  const gl = useThree((s) => s.gl);
  const pointer = useThree((s) => s.pointer);
  const map = useTexture(asset(issue.cover.art.src), sharpen);
  const stage = useRef<Group>(null);
  const material = useRef<ShaderMaterial>(null);
  const burst = useRef<Mesh>(null);
  const strikeAt = useRef(2.5);

  useEffect(() => {
    // Sideways drags tilt the cover.
    gl.domElement.style.touchAction = 'pan-y';
    // A lifted finger leaves the pointer where it was, which would hold the tilt.
    const release = (e: PointerEvent) => {
      if (e.pointerType === 'touch') pointer.set(0, 0);
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      gl.domElement.style.touchAction = '';
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    };
  }, [gl, pointer]);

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
    const { position, rotation } = stage.current;
    const t = clock.elapsedTime;
    const sway = 0.03 * Math.sin(t * 0.6);
    rotation.y = MathUtils.damp(rotation.y, pointer.x * 0.16 + sway, 4, delta);
    rotation.x = MathUtils.damp(rotation.x, -pointer.y * 0.1, 4, delta);
    position.z = 0.08 * Math.sin(t * 0.9);

    const sinceStrike = t - strikeAt.current;
    const flare = flash(sinceStrike);
    material.current.uniforms.uFlash.value = flare;
    burst.current?.scale.setScalar(1 + 0.05 * Math.sin(t * 2.2) + 0.15 * flare);
    // 2.5 to 6 seconds from one strike to the next.
    if (sinceStrike > 0.8) {
      strikeAt.current = clock.elapsedTime + MathUtils.randFloat(1.7, 5.2);
    }
  });

  const burstUniforms = useMemo(
    // Yellow vanishes on zine paper.
    () => ({ uColor: { value: PALETTE[theme][theme === 'zine' ? 'shade' : 'highlight'] } }),
    [theme],
  );

  const tall = stageShape(size) === 'tall';
  const unitsPerPx = viewport.height / size.height;
  const fit = tall
    ? Math.min(
        (viewport.width * 0.92) / WIDTH,
        ((size.height - INSET_TOP - INSET_BOTTOM) * unitsPerPx) / HEIGHT,
      )
    : // Leaves room for the hand, which perspective pushes towards the bottom edge.
      Math.min(viewport.width / WIDTH, viewport.height / HEIGHT) * 0.84;
  const y = tall ? ((INSET_BOTTOM - INSET_TOP) / 2) * unitsPerPx : -0.18;

  return (
    <group ref={stage} scale={fit} position={[0, y, 0]}>
      {/* As far forward as the hand, to stay lined up with it, but drawn first. */}
      <mesh ref={burst} position={PICK} renderOrder={-1}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          uniforms={burstUniforms}
          vertexShader={plainVertex}
          fragmentShader={burstFragment}
        />
      </mesh>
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
  );
}
