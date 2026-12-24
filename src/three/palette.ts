import { Color } from 'three';
import type { Theme } from '../state/issueStore';

/** The theme roles from app/globals.css, for shaders. Change both together. */
export const PALETTE: Record<
  Theme,
  Record<'field' | 'surface' | 'line' | 'accent' | 'highlight' | 'shade', Color>
> = {
  punk: {
    field: new Color('#100D2E'),
    surface: new Color('#E6D5AC'),
    line: new Color('#000000'),
    accent: new Color('#E0261B'),
    highlight: new Color('#F7C531'),
    shade: new Color('#100D2E'),
  },
  zine: {
    field: new Color('#FAFAF7'),
    surface: new Color('#FAFAF7'),
    line: new Color('#000000'),
    accent: new Color('#E0261B'),
    highlight: new Color('#FFE100'),
    shade: new Color('#FF2E88'),
  },
};
