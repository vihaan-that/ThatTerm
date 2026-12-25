import { Float } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  BackSide,
  BoxGeometry,
  CatmullRomCurve3,
  ExtrudeGeometry,
  MathUtils,
  PlaneGeometry,
  Shape,
  ShapeGeometry,
  Vector2,
  Vector3,
} from 'three';
import { issue } from '../../../content/issue';
import { useIssueStore, type Theme } from '../../state/issueStore';
import { Krackle } from '../krackle/Krackle';
import { PALETTE } from '../palette';
import {
  CutoutProp,
  Inked,
  inkTime,
  Lantern,
  Laptop,
  Poster,
  RecordPlayer,
  useLanternColor,
  usePainted,
} from './StageProps';

const BOOK_Y = -2;

/** Out of the spine: one plume behind the objects, two sprays to each side. */
const ERUPTION = (
  [
    [[0, 0, 0], [0.1, 0.6, -0.3], [-0.1, 1.3, -0.8], [0.15, 2.4, -1.3]],
    [[0, 0, 0.3], [-0.5, 0.55, 0.1], [-1.2, 0.95, -0.2], [-2.2, 1.1, -0.6]],
    [[0, 0, 0.3], [0.5, 0.55, 0.1], [1.2, 0.95, -0.2], [2.2, 1.1, -0.6]],
    [[0, 0, -0.3], [-0.3, 0.9, -0.7], [-1, 1.9, -1.2], [-1.5, 2.9, -1.5]],
    [[0, 0, -0.3], [0.3, 0.9, -0.7], [1, 1.9, -1.2], [1.5, 2.9, -1.5]],
  ] as [number, number, number][][]
).map((points) => new CatmullRomCurve3(points.map((p) => new Vector3(...p))));

const voidVertex = /* glsl */ `
varying vec3 vDirection;
void main() {
  vDirection = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const voidFragment = /* glsl */ `
uniform vec3 uField;
uniform vec3 uDots;
uniform float uCell;
uniform float uMaxDot;
varying vec3 vDirection;

void main() {
  // Clear behind the book; the dots swell away from it until they close up.
  float glow = smoothstep(0.72, 1.0, -normalize(vDirection).z);
  vec2 grid = mat2(0.7071, -0.7071, 0.7071, 0.7071) * gl_FragCoord.xy / uCell;
  float radius = mix(uMaxDot, -0.1, glow);
  float ink = 1.0 - smoothstep(radius - 0.05, radius + 0.05, length(fract(grid) - 0.5));
  gl_FragColor = vec4(mix(uField, uDots, ink), 1.0);
  #include <colorspace_fragment>
}
`;

/** Cobalt fading into black through Ben-Day dots. Zine: pink dots on paper. */
function Void() {
  const theme = useIssueStore((s) => s.theme);
  const dpr = useThree((s) => s.viewport.dpr);
  const uniforms = useMemo(
    () => ({
      uField: { value: PALETTE[theme].field },
      uDots: { value: PALETTE[theme][theme === 'zine' ? 'shade' : 'line'] },
      uCell: { value: 14 * dpr },
      uMaxDot: { value: theme === 'zine' ? 0.3 : 0.62 },
    }),
    [theme, dpr],
  );

  return (
    <mesh>
      <sphereGeometry args={[45, 32, 16]} />
      <shaderMaterial
        side={BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={voidVertex}
        fragmentShader={voidFragment}
      />
    </mesh>
  );
}

const PAGE_WIDTH = 2.6;
const PAGE_DEPTH = 3.3;

/** Height of the open pages: low at the spine, a swell, then flat to the edge. */
const pageHeight = (x: number) => {
  const t = Math.min(1, Math.abs(x) / PAGE_WIDTH);
  return 0.1 + 0.1 * t + 0.85 * Math.sqrt(t) * (1 - t);
};

const PAGE_BLOCK = (() => {
  const steps = Array.from(
    { length: 49 },
    (_, i) => (i / 24 - 1) * PAGE_WIDTH,
  );
  const profile = new Shape([
    new Vector2(-PAGE_WIDTH, 0),
    ...steps.map((x) => new Vector2(x, pageHeight(x))),
    new Vector2(PAGE_WIDTH, 0),
  ]);
  return new ExtrudeGeometry(profile, {
    depth: PAGE_DEPTH,
    bevelEnabled: false,
  }).translate(0, -0.05, -PAGE_DEPTH / 2);
})();

const SPREAD = (() => {
  const sheet = new PlaneGeometry(
    PAGE_WIDTH * 2 - 0.08,
    PAGE_DEPTH - 0.08,
    64,
    1,
  ).rotateX(-Math.PI / 2);
  const { position } = sheet.attributes;
  for (let i = 0; i < position.count; i++) {
    position.setY(i, pageHeight(position.getX(i)) - 0.03);
  }
  sheet.computeVertexNormals();
  return sheet;
})();

const BOARDS = new BoxGeometry(PAGE_WIDTH * 2 + 0.3, 0.1, PAGE_DEPTH + 0.24);

const PANELS = [
  { box: [30, 30, 452, 250], fill: 'shade', bolt: 'highlight' },
  { box: [30, 304, 214, 316], fill: 'highlight', bolt: 'accent' },
  { box: [268, 304, 214, 316], fill: 'accent', bolt: 'surface' },
  { box: [542, 30, 214, 316], fill: 'accent', bolt: 'highlight' },
  { box: [780, 30, 214, 316], fill: 'shade', bolt: 'surface' },
  { box: [542, 370, 452, 250], fill: 'highlight', bolt: 'shade' },
] as const;

/** A wordless spread: flat colour, Ben-Day dots and a bolt in every panel. */
function drawSpread(ctx: CanvasRenderingContext2D, theme: Theme) {
  const css = (role: keyof (typeof PALETTE)[Theme]) =>
    `#${PALETTE[theme][role].getHexString()}`;
  ctx.fillStyle = css('surface');
  ctx.fillRect(0, 0, 1024, 650);
  ctx.lineWidth = 9;
  ctx.lineJoin = 'miter';
  ctx.strokeStyle = css('line');

  for (const { box, fill, bolt } of PANELS) {
    const [x, y, w, h] = box;
    ctx.fillStyle = css(fill);
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = css('line');
    for (let row = 0; row * 12 < h; row++) {
      for (let dx = (row % 2) * 6 + 6; dx < w; dx += 12) {
        ctx.beginPath();
        // Heavier towards the bottom of the panel.
        ctx.arc(x + dx, y + row * 12, (4.5 * row * 12) / h, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = css(bolt);
    ctx.beginPath();
    for (const [u, v] of [
      [0.62, 0.08], [0.3, 0.55], [0.48, 0.52], [0.36, 0.92], [0.72, 0.4], [0.53, 0.43],
    ]) {
      ctx.lineTo(x + u * w, y + v * h);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeRect(x, y, w, h);
  }

  // The gutter's shadow.
  const gutter = ctx.createLinearGradient(462, 0, 562, 0);
  gutter.addColorStop(0, 'transparent');
  gutter.addColorStop(0.5, css('line'));
  gutter.addColorStop(1, 'transparent');
  ctx.globalAlpha = 0.6;
  ctx.fillStyle = gutter;
  ctx.fillRect(462, 0, 100, 650);
}

function OpenBook() {
  const theme = useIssueStore((s) => s.theme);
  const spread = usePainted(`spread ${theme}`, 1024, 650, (ctx) =>
    drawSpread(ctx, theme),
  );

  return (
    <group position={[0, BOOK_Y - 0.3, 0]} rotation-x={0.5}>
      <Inked geometry={BOARDS} color={PALETTE[theme].accent} position-y={-0.1} />
      <Inked geometry={PAGE_BLOCK} color={PALETTE[theme].surface} />
      <mesh geometry={SPREAD}>
        <meshToonMaterial map={spread} />
      </mesh>
    </group>
  );
}

/** A rectangle with ripped edges, centred on the origin. */
function tornShape(width: number, height: number, rip: number) {
  const random = MathUtils.seededRandom;
  const corners = [
    [-0.5, -0.5],
    [0.5, -0.5],
    [0.5, 0.5],
    [-0.5, 0.5],
  ];
  return new Shape(
    corners.flatMap(([x, y], i) => {
      const [nextX, nextY] = corners[(i + 1) % 4];
      return Array.from({ length: 7 }, (_, step) => {
        const t = step / 7;
        return new Vector2(
          MathUtils.lerp(x, nextX, t) * width + (random() - 0.5) * rip,
          MathUtils.lerp(y, nextY, t) * height + (random() - 0.5) * rip,
        );
      });
    }),
  );
}

/** Seeded, so the shards hang in the same places on every visit. */
const SHARDS = (() => {
  const random = MathUtils.seededRandom;
  random(7);
  const fills = ['shade', 'highlight', 'accent'] as const;
  return Array.from({ length: 12 }, (_, i) => {
    // An uneven ring behind the objects.
    const angle = ((i + random() * 0.6) / 12) * Math.PI * 2;
    const reach = 4.5 + random() * 4;
    const width = 0.8 + random() * 0.9;
    const height = 0.7 + random() * 0.8;
    return {
      fill: fills[i % fills.length],
      position: new Vector3(
        Math.cos(angle) * reach,
        0.8 + Math.sin(angle) * reach * 0.75,
        -3.6 - random() * 2.5,
      ),
      tilt: (random() - 0.5) * 1.2,
      paper: new ExtrudeGeometry(tornShape(width, height, 0.16), {
        depth: 0.04,
        bevelEnabled: false,
      }).translate(0, 0, -0.02),
      panel: new ShapeGeometry(tornShape(width * 0.74, height * 0.72, 0.05)),
    };
  });
})();

function Shards() {
  const colors = PALETTE[useIssueStore((s) => s.theme)];

  return SHARDS.map(({ fill, position, tilt, paper, panel }, i) => (
    <Float
      key={i}
      position={position}
      speed={1.2}
      rotationIntensity={0.9}
      floatIntensity={0.8}
    >
      <Inked geometry={paper} color={colors.surface} rotation-z={tilt}>
        <mesh geometry={panel} position-z={0.035}>
          <meshBasicMaterial color={colors[fill]} />
        </mesh>
      </Inked>
    </Float>
  ));
}

/** The hub: an open comic in the void, with everything it's about floating around it. */
export default function SplashStage() {
  const lantern = useLanternColor();
  const frame = useRef(0);

  useEffect(
    () => () => {
      const { hover, setStageReady } = useIssueStore.getState();
      // Nothing fires pointer-out when the scene goes away.
      hover(null);
      setStageReady(false);
    },
    [],
  );

  useFrame(({ clock }) => {
    inkTime.value = clock.elapsedTime;
    // By the second frame the first has compiled its shaders and is on screen.
    if (++frame.current === 2) useIssueStore.getState().setStageReady(true);
  });

  return (
    <>
      <Void />
      <ambientLight intensity={1.2} />
      <directionalLight position={[-3, 6, 6]} intensity={1.5} />
      <pointLight position={[0, 1.2, 3]} color={lantern} intensity={22} />

      <OpenBook />
      <group position-y={BOOK_Y} scale={2}>
        <Krackle curves={ERUPTION} />
      </group>
      <Shards />

      {issue.objects.map(
        ({ id, art }) => art && <CutoutProp key={id} id={id} src={art.src} />,
      )}
      <Laptop />
      <Poster />
      <Lantern />
      <RecordPlayer />
    </>
  );
}
