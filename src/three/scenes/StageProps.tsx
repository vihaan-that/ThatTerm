import { useCursor, useTexture } from '@react-three/drei';
import { useFrame, useThree, type ThreeElements } from '@react-three/fiber';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  BackSide,
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  DataTexture,
  LatheGeometry,
  MathUtils,
  RedFormat,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  type BufferGeometry,
  type Color,
  type ColorRepresentation,
  type Group,
} from 'three';
import { issue } from '../../../content/issue';
import type { ObjectId } from '../../../content/schema';
import { asset } from '../../lib/basePath';
import {
  LANTERN_COLORS,
  useIssueStore,
  type Theme,
} from '../../state/issueStore';
import { PALETTE } from '../palette';
import { SPOTS, stageShape } from './stageLayout';

/** The outline of whatever is hovered, focused or selected. Yellow vanishes on zine paper. */
const HOT: Record<Theme, Color> = {
  punk: PALETTE.punk.highlight,
  zine: PALETTE.zine.shade,
};

const TERMINAL_TEAL = '#2EC4B6';

/** Three flat steps of light. */
const RAMP = new DataTexture(new Uint8Array([110, 190, 255]), 3, 1, RedFormat);
RAMP.needsUpdate = true;

const noRaycast = () => null;

/** Seconds, shared by every inked mesh. <SplashStage> keeps it running. */
export const inkTime = { value: 0 };

const inkMaterial = (color: Color, width: number) =>
  new ShaderMaterial({
    side: BackSide,
    uniforms: {
      uTime: inkTime,
      uColor: { value: color },
      uWidth: { value: width },
    },
    // Pushed out per axis, not along normals, so the hull stays closed at hard corners.
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uWidth;
      void main() {
        float redraw = floor(uTime * 8.0);
        float boil = 1.0 + 0.35 * sin(dot(position, vec3(9.0, 7.0, 11.0)) + redraw * 2.4);
        gl_Position = projectionMatrix * modelViewMatrix
          * vec4(position + sign(position) * uWidth * boil, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });

const INK: Record<Theme, { line: ShaderMaterial; hot: ShaderMaterial }> = {
  punk: {
    line: inkMaterial(PALETTE.punk.line, 0.03),
    hot: inkMaterial(HOT.punk, 0.06),
  },
  zine: {
    line: inkMaterial(PALETTE.zine.line, 0.03),
    hot: inkMaterial(HOT.zine, 0.06),
  },
};

/** A toon-shaded mesh with a boiling ink line. The geometry must surround its own origin. */
export function Inked({
  geometry,
  color,
  emissive,
  hot = false,
  children,
  ...group
}: Omit<ThreeElements['group'], 'ref'> & {
  geometry: BufferGeometry;
  color: ColorRepresentation;
  emissive?: ColorRepresentation;
  hot?: boolean;
}) {
  const ink = INK[useIssueStore((s) => s.theme)];

  return (
    <group {...group}>
      <mesh geometry={geometry}>
        <meshToonMaterial
          color={color}
          gradientMap={RAMP}
          emissive={emissive ?? '#000000'}
          emissiveIntensity={1}
        />
      </mesh>
      <mesh
        geometry={geometry}
        material={hot ? ink.hot : ink.line}
        raycast={noRaycast}
      />
      {children}
    </group>
  );
}

/** A texture drawn with 2D canvas calls, redrawn when `key` changes. */
export function usePainted(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext('2d')!);
    const painted = new CanvasTexture(canvas);
    painted.colorSpace = SRGBColorSpace;
    painted.anisotropy = 4;
    return painted;
    // `draw` is a new function every render; `key` says when its output changes.
  }, [key, width, height]);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/** Hovered with the pointer, focused from the index, or selected. */
const useHot = (id: ObjectId) =>
  useIssueStore((s) => s.hoveredId === id || s.selectedId === id);

/** Puts an object in its spot and makes it hoverable and clickable. A click selects it by default. */
function Prop({
  id,
  onClick,
  children,
}: {
  id: ObjectId;
  onClick?: () => void;
  children: ReactNode;
}) {
  const hot = useHot(id);
  const hovered = useIssueStore((s) => s.hoveredId === id);
  const hover = useIssueStore((s) => s.hover);
  const select = useIssueStore((s) => s.select);
  const shape = useThree((s) => stageShape(s.size));
  const body = useRef<Group>(null);
  const spot = SPOTS[id];
  useCursor(hovered);

  useFrame(({ clock }, delta) => {
    if (!body.current) return;
    const { position, scale } = body.current;
    position.y = 0.06 * Math.sin(clock.elapsedTime * 0.9 + spot.wide[0]);
    scale.setScalar(MathUtils.damp(scale.x, hot ? 1.15 : 1, 12, delta));
  });

  return (
    <group
      position={spot[shape]}
      rotation-z={spot.tilt}
      onPointerOver={(e) => {
        e.stopPropagation();
        hover(id);
      }}
      onPointerOut={() => hover(null)}
      onClick={(e) => {
        e.stopPropagation();
        // The end of an orbit drag is not a click.
        if (e.delta > 4) return;
        if (onClick) onClick();
        else select(id);
      }}
    >
      <group ref={body}>{children}</group>
    </group>
  );
}

const cutoutVertex = /* glsl */ `
uniform vec2 uSize;
varying vec2 vUv;

void main() {
  // Room for the border. The geometry stays the size of the art, so hits stay tight.
  vec2 grown = 1.0 + 0.4 / uSize;
  vUv = (uv - 0.5) * grown + 0.5;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy * grown, position.z, 1.0);
}
`;

const cutoutFragment = /* glsl */ `
#include <common>
uniform sampler2D uMap;
uniform vec2 uSize;
uniform float uTime;
uniform float uHot;
uniform float uZine;
uniform vec3 uPaper;
uniform vec3 uShade;
uniform vec3 uInk;
uniform vec3 uGlow;
varying vec2 vUv;

float inside(vec2 uv) {
  vec2 within = step(0.0, uv) * step(uv, vec2(1.0));
  return within.x * within.y;
}

/** A fixed mip level, because these reads sit in a branch, where there are no derivatives. */
float alphaAt(vec2 uv) {
  return textureLod(uMap, uv, 1.0).a * inside(uv);
}

void main() {
  // The texture has no colour space set, so this is still sRGB.
  vec4 art = texture2D(uMap, vUv);
  art.a *= inside(vUv);

  // The silhouette, grown by a distance in world units: paper, then ink, then the hot glow.
  // Only the edge needs it, and most of a cutout is solid art.
  float paper = art.a;
  float ink = art.a;
  float glow = art.a;
  if (art.a < 0.99) {
    // The line is redrawn 8 times a second, and harder while hot.
    float redraw = floor(uTime * 8.0);
    vec2 p = vUv * uSize;
    vec2 boil = vec2(sin(p.y * 11.0 + redraw * 2.3), sin(p.x * 10.0 + redraw * 3.1));
    vec2 at = vUv + boil * mix(0.006, 0.018, uHot) / uSize;

    for (int i = 0; i < 8; i++) {
      float turn = float(i) * PI2 / 8.0;
      vec2 way = vec2(cos(turn), sin(turn)) / uSize;
      paper = max(paper, alphaAt(at + way * 0.055));
      ink = max(ink, alphaAt(at + way * 0.085));
      if (uHot > 0.01) glow = max(glow, uHot * alphaAt(at + way * (0.085 + 0.07 * uHot)));
    }
    ink = max(ink, paper);
    glow = max(glow, ink);
  }
  if (glow < 0.01) discard;

  // Zine: the cover's photocopy.
  float warm = smoothstep(0.35, 0.6, art.r - art.b);
  float grey = smoothstep(0.15, 0.8, dot(art.rgb, vec3(0.299, 0.587, 0.114)));
  vec3 copy = pow(grey, 2.2) * mix(uPaper, uShade, warm);
  vec3 print = mix(sRGBTransferEOTF(art).rgb, copy, uZine);

  vec3 color = mix(uGlow, uInk, ink);
  color = mix(color, uPaper, paper);
  color = mix(color, print, art.a);
  gl_FragColor = vec4(color, glow);
  #include <colorspace_fragment>
}
`;

const TAB = new BoxGeometry(0.42, 0.2, 0.05);

/** Flat art cut out of card: paper border, ink line, and a fold-up tab. */
function Cutout({ id, src }: { id: ObjectId; src: string }) {
  const hot = useHot(id);
  const theme = useIssueStore((s) => s.theme);
  const map = useTexture(asset(src));
  const material = useRef<ShaderMaterial>(null);

  const image = map.image as { width: number; height: number };
  const fit = SPOTS[id].size / Math.max(image.width, image.height);
  const width = image.width * fit;
  const height = image.height * fit;

  const uniforms = useMemo(
    () => ({
      uMap: { value: map },
      uSize: { value: new Vector2(width, height) },
      uTime: { value: 0 },
      uHot: { value: 0 },
      uZine: { value: theme === 'zine' ? 1 : 0 },
      uPaper: { value: PALETTE[theme].surface },
      uShade: { value: PALETTE[theme].shade },
      uInk: { value: PALETTE[theme].line },
      uGlow: { value: HOT[theme] },
    }),
    [map, width, height, theme],
  );

  useFrame(({ clock }, delta) => {
    if (!material.current) return;
    const { uTime, uHot } = material.current.uniforms;
    uTime.value = clock.elapsedTime;
    uHot.value = MathUtils.damp(uHot.value, hot ? 1 : 0, 12, delta);
  });

  return (
    <>
      <mesh>
        <planeGeometry args={[width, height]} />
        {/* Coverage instead of blending, so cutouts sort by depth like solid card. */}
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={cutoutVertex}
          fragmentShader={cutoutFragment}
          alphaToCoverage
        />
      </mesh>
      <Inked
        geometry={TAB}
        color={PALETTE[theme].surface}
        hot={hot}
        position={[0, -height / 2 - 0.08, -0.08]}
        rotation-x={-0.5}
      />
    </>
  );
}

export function CutoutProp({ id, src }: { id: ObjectId; src: string }) {
  return (
    <Prop id={id}>
      <Cutout id={id} src={src} />
    </Prop>
  );
}

const crackleVertex = /* glsl */ `
varying vec2 vPosition;
void main() {
  vPosition = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const crackleFragment = /* glsl */ `
uniform float uTime;
uniform vec2 uHalf;
uniform vec3 uBolt;
uniform vec3 uInk;
varying vec2 vPosition;

float hash(float n) { return fract(sin(n) * 43758.5453); }
float jag(float x, float seed) {
  float i = floor(x);
  return mix(hash(i + seed), hash(i + 1.0 + seed), fract(x)) - 0.5;
}

void main() {
  // A rectangle around the poster, bent into a new bolt 12 times a second.
  float strike = mod(floor(uTime * 12.0), 97.0) * 7.0;
  float along = atan(vPosition.y, vPosition.x) * 5.0;
  vec2 past = abs(vPosition) - uHalf;
  float d = max(past.x, past.y) + 0.26 * jag(along * 2.0, strike) + 0.12 * jag(along * 6.0, strike + 3.0);
  float edge = 1.0 - smoothstep(0.05, 0.065, abs(d));
  if (edge < 0.01) discard;
  gl_FragColor = vec4(mix(uInk, uBolt, 1.0 - smoothstep(0.022, 0.035, abs(d))), edge);
  #include <colorspace_fragment>
}
`;

function Crackle({ width, height }: { width: number; height: number }) {
  const theme = useIssueStore((s) => s.theme);
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uHalf: { value: new Vector2(width / 2 + 0.1, height / 2 + 0.1) },
      uBolt: { value: PALETTE[theme].highlight },
      uInk: { value: PALETTE[theme].line },
    }),
    [width, height, theme],
  );

  useFrame(({ clock }) => {
    if (material.current) {
      material.current.uniforms.uTime.value = clock.elapsedTime;
    }
  });

  return (
    <mesh position-z={0.08} raycast={noRaycast}>
      <planeGeometry args={[width + 0.9, height + 0.9]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={crackleVertex}
        fragmentShader={crackleFragment}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

/** The cover art, pinned up. It bites: lightning runs around it while hot. */
export function Poster() {
  const { size } = SPOTS.poster;

  return (
    <Prop id="poster">
      <Cutout id="poster" src={issue.cover.art.src} />
      {/* The cover art is 3:4. */}
      {useHot('poster') && <Crackle width={size * 0.75} height={size} />}
    </Prop>
  );
}

const LAPTOP_BASE = new BoxGeometry(1.6, 0.1, 1);
const LAPTOP_KEYS = new BoxGeometry(1.36, 0.03, 0.5);
const LAPTOP_LID = new BoxGeometry(1.6, 1.05, 0.08);

export function Laptop() {
  const hot = useHot('laptop');
  const colors = PALETTE[useIssueStore((s) => s.theme)];
  const cursor = useRef<Group>(null);
  const terminalOpen = useIssueStore((s) => s.terminalOpen);
  const [fontReady, setFontReady] = useState(false);

  // The terminal is what fetches Hack. Until then the prompt is in the system's monospace.
  useEffect(() => {
    if (!terminalOpen && !document.fonts.check('38px Hack')) return;
    const done = () => setFontReady(true);
    document.fonts.load('38px Hack').then(done, done);
  }, [terminalOpen]);

  const screen = usePainted(`terminal ${fontReady}`, 640, 400, (ctx) => {
    ctx.fillStyle = '#03211f';
    ctx.fillRect(0, 0, 640, 400);
    ctx.fillStyle = TERMINAL_TEAL;
    // Drawing with a font fetches it, so it isn't named until it is here.
    ctx.font = fontReady ? '38px Hack, monospace' : '38px monospace';
    ctx.fillText(issue.terminal.prompt, 32, 76);
    // Scan lines.
    ctx.fillStyle = 'rgb(0 0 0 / 0.25)';
    for (let y = 0; y < 400; y += 8) ctx.fillRect(0, y, 640, 3);
  });

  useFrame(({ clock }) => {
    if (cursor.current) cursor.current.visible = clock.elapsedTime % 1 < 0.5;
  });

  const open = () => {
    const { select, setTerminalOpen } = useIssueStore.getState();
    select('laptop');
    setTerminalOpen(true);
  };

  return (
    <Prop id="laptop" onClick={open}>
      <group rotation={[0.35, -0.25, 0]}>
        <Inked
          geometry={LAPTOP_BASE}
          color={colors.surface}
          hot={hot}
          position={[0, -0.5, 0.2]}
        >
          <mesh geometry={LAPTOP_KEYS} position={[0, 0.055, -0.1]}>
            <meshBasicMaterial color={colors.line} />
          </mesh>
        </Inked>
        <Inked
          geometry={LAPTOP_LID}
          color={colors.accent}
          hot={hot}
          position={[0, 0.06, -0.42]}
          rotation-x={-0.2}
        >
          <mesh position-z={0.05}>
            <planeGeometry args={[1.42, 0.888]} />
            <meshBasicMaterial map={screen} />
          </mesh>
          {/* Just after the painted prompt. */}
          <group ref={cursor} position={[0.48, 0.3, 0.06]}>
            <mesh>
              <planeGeometry args={[0.05, 0.1]} />
              <meshBasicMaterial color={TERMINAL_TEAL} />
            </mesh>
          </group>
        </Inked>
      </group>
    </Prop>
  );
}

/** Pleated paper: every other ring sticks out. */
const LANTERN_BODY = new LatheGeometry(
  Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    return new Vector2(
      0.2 + 0.4 * Math.sin(Math.PI * t) + (i % 2) * 0.04,
      t - 0.5,
    );
  }),
  24,
);
const LANTERN_CAP = new CylinderGeometry(0.22, 0.22, 0.1, 24);
const LANTERN_TASSEL = new CylinderGeometry(0.03, 0.07, 0.24, 8);

export const useLanternColor = () =>
  LANTERN_COLORS[useIssueStore((s) => s.lanternColorIdx)];

export function Lantern() {
  const hot = useHot('lantern');
  const color = useLanternColor();
  const colors = PALETTE[useIssueStore((s) => s.theme)];
  const cycleLantern = useIssueStore((s) => s.cycleLantern);

  return (
    <Prop id="lantern" onClick={cycleLantern}>
      <Inked geometry={LANTERN_BODY} color={color} emissive={color} hot={hot} />
      <Inked
        geometry={LANTERN_CAP}
        color={colors.accent}
        hot={hot}
        position-y={0.53}
      />
      <Inked
        geometry={LANTERN_CAP}
        color={colors.accent}
        hot={hot}
        position-y={-0.53}
      />
      <Inked
        geometry={LANTERN_TASSEL}
        color={colors.highlight}
        hot={hot}
        position-y={-0.7}
      />
    </Prop>
  );
}

const DECK = new BoxGeometry(1.5, 0.2, 1.2);
const VINYL = new CylinderGeometry(0.52, 0.52, 0.05, 40);
const LABEL = new CylinderGeometry(0.19, 0.19, 0.06, 24);
const LABEL_MARK = new BoxGeometry(0.05, 0.07, 0.14);
const TONEARM = new BoxGeometry(0.05, 0.05, 0.72);

export function RecordPlayer() {
  const hot = useHot('record');
  const colors = PALETTE[useIssueStore((s) => s.theme)];
  const toggleTheme = useIssueStore((s) => s.toggleTheme);
  const vinyl = useRef<Group>(null);

  useFrame((_, delta) => {
    // 33⅓ rpm.
    if (vinyl.current) vinyl.current.rotation.y -= delta * 3.49;
  });

  return (
    <Prop id="record" onClick={toggleTheme}>
      <group rotation={[0.8, -0.2, 0]}>
        <Inked geometry={DECK} color={colors.accent} hot={hot} />
        <group ref={vinyl} position={[-0.17, 0.14, 0]}>
          <Inked geometry={VINYL} color="#2a2a2a" />
          <mesh geometry={LABEL} position-y={0.01}>
            <meshBasicMaterial color={colors.highlight} />
          </mesh>
          {/* Off centre, so you can see it turn. */}
          <mesh geometry={LABEL_MARK} position={[0, 0.02, 0.1]}>
            <meshBasicMaterial color={colors.line} />
          </mesh>
        </group>
        <Inked
          geometry={TONEARM}
          color={colors.surface}
          hot={hot}
          position={[0.45, 0.22, 0]}
          rotation-y={-0.35}
        />
      </group>
    </Prop>
  );
}
