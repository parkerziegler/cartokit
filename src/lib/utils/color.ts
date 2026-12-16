import * as d3 from 'd3';
import { startCase } from 'lodash-es';

import { DEFAULT_QUANTITATIVE_SCHEME } from '#lib/utils/constants.ts';

/**
 * The quantitative D3 color schemes available in cartokit, in display order.
 */
export const QUANTITATIVE_COLOR_SCHEMES = [
  // Sequential, single-hue schemes.
  'schemeBlues',
  'schemeGreens',
  'schemeGreys',
  'schemeOranges',
  'schemePurples',
  'schemeReds',
  // Sequential, multi-hue schemes.
  'schemeBuGn',
  'schemeBuPu',
  'schemeGnBu',
  'schemeOrRd',
  'schemePuBuGn',
  'schemePuBu',
  'schemePuRd',
  'schemeRdPu',
  'schemeYlGnBu',
  'schemeYlGn',
  'schemeYlOrBr',
  'schemeYlOrRd',
  // Diverging schemes.
  'schemeBrBG',
  'schemePRGn',
  'schemePiYG',
  'schemePuOr',
  'schemeRdBu',
  'schemeRdGy',
  'schemeRdYlBu',
  'schemeRdYlGn',
  'schemeSpectral'
] as const;

/**
 * Represents a quantitative D3 color scheme.
 */
export type QuantitativeColorScheme =
  (typeof QUANTITATIVE_COLOR_SCHEMES)[number];

/**
 * The categorical D3 color schemes available in cartokit, in display order.
 */
export const CATEGORICAL_COLOR_SCHEMES = [
  'schemeCategory10',
  'schemeAccent',
  'schemeDark2',
  'schemeObservable10',
  'schemePaired',
  'schemePastel1',
  'schemePastel2',
  'schemeSet1',
  'schemeSet2',
  'schemeSet3',
  'schemeTableau10'
] as const;

/**
 * Represents a categorical D3 color scheme.
 */
export type CategoricalColorScheme = (typeof CATEGORICAL_COLOR_SCHEMES)[number];

/**
 * Represents the direction of a color scheme.
 */
export type SchemeDirection = 'Forward' | 'Reverse';

/**
 * A type guard to narrow a scheme to a {@link QuantitativeColorScheme}.
 *
 * @param scheme The name of the scheme to test.
 * @returns A Boolean flag indicating whether the scheme is a
 * {@link QuantitativeColorScheme}.
 */
export function isQuantitativeColorScheme(
  scheme: string
): scheme is QuantitativeColorScheme {
  return QUANTITATIVE_COLOR_SCHEMES.includes(scheme as QuantitativeColorScheme);
}

/**
 * Materialize a quantitative color scheme into an array of colors.
 *
 * @param scheme A {@link QuantitativeColorScheme}.
 * @param direction The {@link SchemeDirection} of the scheme.
 * @param count The number of colors in the color scale.
 * @returns An array of colors in hexadecimal format.
 */
function materializeQuantitativeColorScheme(
  scheme: QuantitativeColorScheme,
  direction: SchemeDirection,
  count: number
): string[] {
  const colors = d3[scheme][count];

  return direction === 'Reverse' ? [...colors].reverse() : [...colors];
}

/**
 * Materialize a categorical color scheme into an array of colors.
 *
 * @param scheme A @link{CategoricalColorScheme}.
 * @param direction The @link{SchemeDirection} of the scheme.
 * @returns An array of colors in hexadecimal format.
 */
function materializeCategoricalColorScheme(
  scheme: CategoricalColorScheme,
  direction: SchemeDirection
): string[] {
  const colors = d3[scheme];

  return direction === 'Reverse' ? [...colors].reverse() : [...colors];
}

/**
 * Materialize a color scheme into an array of colors.
 *
 * @param scheme A @link{CategoricalColorScheme} or @link{QuantitativeColorScheme}.
 * @param direction The @link{SchemeDirection} of the scheme.
 * @param count The number of colors in the color scale.
 * @returns An array of colors in hexadecimal format.
 */
export function materializeColorScheme(
  scheme: CategoricalColorScheme | QuantitativeColorScheme,
  direction: SchemeDirection,
  count = 0
): string[] {
  return isQuantitativeColorScheme(scheme)
    ? materializeQuantitativeColorScheme(scheme, direction, count)
    : materializeCategoricalColorScheme(scheme, direction);
}

export const QUANTITATIVE_COLOR_RAMPS = [
  // Sequential, single-hue ramps.
  'interpolateBlues',
  'interpolateGreens',
  'interpolateGreys',
  'interpolateOranges',
  'interpolatePurples',
  'interpolateReds',
  // Sequential, multi-hue ramps.
  'interpolateBuGn',
  'interpolateBuPu',
  'interpolateGnBu',
  'interpolateOrRd',
  'interpolatePuBuGn',
  'interpolatePuBu',
  'interpolatePuRd',
  'interpolateRdPu',
  'interpolateYlGnBu',
  'interpolateYlGn',
  'interpolateYlOrBr',
  'interpolateYlOrRd',
  'interpolateCividis',
  'interpolateViridis',
  'interpolateInferno',
  'interpolateMagma',
  'interpolatePlasma',
  'interpolateWarm',
  'interpolateCool',
  'interpolateCubehelixDefault',
  'interpolateTurbo',
  // Diverging ramps.
  'interpolateBrBG',
  'interpolatePRGn',
  'interpolatePiYG',
  'interpolatePuOr',
  'interpolateRdBu',
  'interpolateRdGy',
  'interpolateRdYlBu',
  'interpolateRdYlGn',
  'interpolateSpectral',
  // Cyclical ramps.
  'interpolateRainbow',
  'interpolateSinebow'
] as const;

/**
 * Represents a quantitative D3 color scheme.
 */
export type QuantitativeColorRamp = (typeof QUANTITATIVE_COLOR_RAMPS)[number];

/**
 * Represents the direction of a color ramp.
 */
export type RampDirection = 'Forward' | 'Reverse';

/**
 * Materialize a {@link QuantitativeColorRamp} into an array of colors.
 *
 * @param ramp The {@link QuantitativeColorRamp} to materialize.
 * @param rampDirection The {@link RampDirection} of the color ramp.
 * @param n The number of colors to materialize.
 * @returns An array of colors in hexadecimal format.
 */
export function materializeColorRamp(
  ramp: QuantitativeColorRamp,
  rampDirection: RampDirection,
  n = 256
): string[] {
  const interpolate = d3[ramp];
  const colors: string[] = [];

  for (let i = 0; i <= n; i++) {
    colors.push(
      d3
        .rgb(interpolate((rampDirection === 'Forward' ? i : n - i) / n))
        .formatHex()
    );
  }

  return colors;
}

/**
 * Convert a {@link QuantitativeColorScheme} to a {@link QuantitativeColorRamp}.
 *
 * @param scheme The {@link QuantitativeColorScheme} to convert.
 * @returns The {@link QuantitativeColorRamp} equivalent.
 */
export function convertSchemeToRamp(
  scheme: QuantitativeColorScheme
): QuantitativeColorRamp {
  return scheme.replace('scheme', 'interpolate') as QuantitativeColorRamp;
}

/**
 * Convert a {@link QuantitativeColorRamp} to a {@link QuantitativeColorScheme}.
 *
 * @param ramp The {@link QuantitativeColorRamp} to convert.
 * @returns The {@link QuantitativeColorScheme} equivalent.
 */
export function convertRampToScheme(
  ramp: QuantitativeColorRamp
): QuantitativeColorScheme {
  const id = ramp.replace('interpolate', 'scheme');

  if (isQuantitativeColorScheme(id)) {
    return id;
  }

  return DEFAULT_QUANTITATIVE_SCHEME;
}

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
 * Replace hue abbreviations (e.g., 'Br') with readable names (e.g., 'Brown').
 *
 * @param name The name of the {@link CategoricalColorScheme},
 * {@link QuantitativeColorScheme}, or {@link QuantitativeColorRamp} containing
 * hue abbreviations.
 * @returns A human-readable label with hue abbreviations replaced by hue names.
 */
function replaceHueAbbreviationsWithNames(name: string) {
  if (MULTI_HUE.test(name)) {
    return name
      .match(HUE)!
      .map((hue) => HUES[hue])
      .join('-');
  }

  return startCase(name);
}

/**
 * Get a human-readable label for a {@link CategoricalColorScheme} or a
 * {@link QuantitativeColorScheme}.
 *
 * @param id The id of the {@link CategoricalColorScheme} or
 * {@link QuantitativeColorScheme}.
 * @returns The label for the scheme, e.g., 'Yellow-Green-Blue'.
 */
export function getColorSchemeLabel(
  id: CategoricalColorScheme | QuantitativeColorScheme
): string {
  const name = id.replace(/^(?:scheme)/, '');

  return replaceHueAbbreviationsWithNames(name);
}

/**
 * Get a human-readable label for a {@link QuantitativeColorRamp}.
 *
 * @param id The id of the {@link QuantitativeColorRamp}.
 * @returns The label for the ramp, e.g., 'Spectral'.
 */
export function getColorRampLabel(id: QuantitativeColorRamp): string {
  const name = id.replace(/^(?:interpolate)/, '');

  return replaceHueAbbreviationsWithNames(name);
}

/**
 * Generate a random color in hexademical format.
 *
 * @returns A random color in hexademical format.
 */
export function randomColor(): string {
  const candidate = Math.floor(Math.random() * 16777215).toString(16);

  return '#000000'.slice(0, -candidate.length) + candidate;
}

/**
 * Generate a hexademical color with an alpha channel.
 *
 * @param hex The hexademical color.
 * @param opacity The opacity value, between 0 and 1.
 * @returns An eight-character hexademical color string.
 */
export function hexWithOpacity(hex: string, opacity: number): string {
  const opacityHex = Math.round(opacity * 255).toString(16);

  return `${hex}${opacityHex}`;
}
