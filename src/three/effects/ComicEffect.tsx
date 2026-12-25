import { EffectComposer } from '@react-three/postprocessing';
import { Effect, EffectAttribute } from 'postprocessing';
import { useLayoutEffect, useState } from 'react';
import { Uniform, type WebGLRenderer } from 'three';
import {
  useIssueStore,
  type QualityTier,
  type Theme,
} from '../../state/issueStore';
import { PALETTE } from '../palette';

const fragmentShader = /* glsl */ `
uniform vec3 inkColor;
uniform vec3 shadeColor;
uniform float dotCell;
uniform float plateShift;

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 color = inputColor.rgb;

  // Cyan ink holds back red and yellow ink holds back blue, so those two plates slip.
  if (plateShift > 0.0) {
    vec2 slip = vec2(1.0, -0.5) * plateShift * texelSize;
    color.r = texture2D(inputBuffer, uv - slip).r;
    color.b = texture2D(inputBuffer, uv + slip).b;
  }

  // Dots grow as the tone darkens and close up into solid black.
  float tone = sqrt(luminance(color));
  float shadow = 1.0 - smoothstep(0.05, 0.32, tone);
  vec2 grid = mat2(0.7071, -0.7071, 0.7071, 0.7071) * (uv * resolution / dotCell);
  float radius = shadow * 0.85;
  float aa = 0.7 / dotCell;
  float ink = 1.0 - smoothstep(radius - aa, radius + aa, length(fract(grid) - 0.5));

  vec3 screened = mix(color, shadeColor, 0.35 * (1.0 - shadow));
  screened = mix(screened, inkColor, ink);
  color = mix(color, screened, 0.5 * smoothstep(0.0, 0.2, shadow));

  outputColor = vec4(color, inputColor.a);
}
`;

const CELL_PX = 6;

class ComicEffectImpl extends Effect {
  private shiftPx = 0;

  constructor() {
    super('ComicEffect', fragmentShader, {
      // It samples neighbouring pixels.
      attributes: EffectAttribute.CONVOLUTION,
      uniforms: new Map<string, Uniform>([
        ['inkColor', new Uniform(PALETTE.punk.line)],
        ['shadeColor', new Uniform(PALETTE.punk.shade)],
        ['dotCell', new Uniform(6)],
        ['plateShift', new Uniform(0)],
      ]),
    });
  }

  configure(theme: Theme, tier: QualityTier) {
    this.uniforms.get('inkColor')!.value = PALETTE[theme].line;
    this.uniforms.get('shadeColor')!.value = PALETTE[theme].shade;
    this.shiftPx = tier === 'high' ? 1 : 0;
  }

  /** Sizes are in CSS pixels; the shader works in device pixels. */
  update(renderer: WebGLRenderer) {
    const dpr = renderer.getPixelRatio();
    this.uniforms.get('dotCell')!.value = CELL_PX * dpr;
    this.uniforms.get('plateShift')!.value = this.shiftPx * dpr;
  }
}

/** The full-screen print pass: Ben-Day shadows and slipped colour plates. Too dear for phones. */
export default function ComicPass() {
  const theme = useIssueStore((s) => s.theme);
  const tier = useIssueStore((s) => s.qualityTier);
  const [effect] = useState(() => new ComicEffectImpl());

  useLayoutEffect(() => effect.configure(theme, tier), [effect, theme, tier]);

  return (
    <EffectComposer>
      <primitive object={effect} />
    </EffectComposer>
  );
}
