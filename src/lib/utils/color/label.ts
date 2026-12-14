import { startCase } from 'lodash-es';

import type {
  CategoricalColorScheme,
  QuantitativeColorRamp,
  QuantitativeColorScheme
} from '#lib/types/color.ts';

/**
 * The ColorBrewer hue abbreviations used in d3 scheme and ramp names.
 */
const HUES: Record<string, string> = {
  BG: 'Blue-Green',
  Br: 'Brown',
  Bu: 'Blue',
  Gn: 'Green',
  Gy: 'Grey',
  Or: 'Orange',
  PR: 'Purple',
  Pi: 'Pink',
  Pu: 'Purple',
  Rd: 'Red',
  YG: 'Yellow-Green',
  Yl: 'Yellow'
};

const HUE = new RegExp(Object.keys(HUES).join('|'), 'g');
const MULTI_HUE = new RegExp(`^(?:${Object.keys(HUES).join('|')})+$`);

/**
 * Get a human-readable label for a d3 color scheme or ramp.
 *
 * @param id The id of the scheme or ramp, e.g., 'schemeYlGnBu'.
 * @returns The label for the scheme or ramp, e.g., 'Yellow-Green-Blue'.
 */
export function getColorSchemeLabel(
  id: CategoricalColorScheme | QuantitativeColorScheme | QuantitativeColorRamp
): string {
  const name = id.replace(/^(?:scheme|interpolate)/, '');

  if (MULTI_HUE.test(name)) {
    return name
      .match(HUE)!
      .map((hue) => HUES[hue])
      .join('-');
  }

  return startCase(name);
}
