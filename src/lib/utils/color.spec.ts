import { describe, expect, test } from 'vitest';

import {
  CATEGORICAL_COLOR_SCHEMES,
  convertRampToScheme,
  convertSchemeToRamp,
  getColorRampLabel,
  getColorSchemeLabel,
  QUANTITATIVE_COLOR_RAMPS,
  QUANTITATIVE_COLOR_SCHEMES
} from '#lib/utils/color.ts';
import { DEFAULT_QUANTITATIVE_SCHEME } from '#lib/utils/constants.ts';

describe('convertSchemeToRamp', () => {
  test('converts a valid sequential single-hue scheme to its ramp', () => {
    expect(convertSchemeToRamp('schemeBlues')).toBe('interpolateBlues');
  });

  test('converts a valid sequential multi-hue scheme to its ramp', () => {
    expect(convertSchemeToRamp('schemeBuGn')).toBe('interpolateBuGn');
  });

  test('converts a valid diverging scheme to its ramp', () => {
    expect(convertSchemeToRamp('schemeSpectral')).toBe('interpolateSpectral');
  });
});

describe('convertRampToScheme', () => {
  test('converts a valid sequential single-hue ramp to its scheme', () => {
    expect(convertRampToScheme('interpolateBlues')).toBe('schemeBlues');
  });

  test('converts a valid sequential multi-hue ramp to its scheme', () => {
    expect(convertRampToScheme('interpolateBuGn')).toBe('schemeBuGn');
  });

  test('converts a valid diverging ramp to its scheme', () => {
    expect(convertRampToScheme('interpolateSpectral')).toBe('schemeSpectral');
  });

  test('returns DEFAULT_QUANTITATIVE_SCHEME when the ramp has no corresponding scheme', () => {
    // 'interpolateViridis' -> 'schemeViridis', which is not a valid scheme.
    expect(convertRampToScheme('interpolateViridis')).toBe(
      DEFAULT_QUANTITATIVE_SCHEME
    );
  });

  test('returns DEFAULT_QUANTITATIVE_SCHEME when the ramp has no corresponding scheme (cyclical)', () => {
    // 'interpolateRainbow' -> 'schemeRainbow', which is not a valid scheme.
    expect(convertRampToScheme('interpolateRainbow')).toBe(
      DEFAULT_QUANTITATIVE_SCHEME
    );
  });
});

describe('getColorSchemeLabel', () => {
  test.each([
    ['schemeBlues', 'Blues'],
    ['schemeSpectral', 'Spectral'],
    ['schemeCategory10', 'Category 10']
  ] as const)('labels the named scheme %s as %s', (id, label) => {
    expect(getColorSchemeLabel(id)).toBe(label);
  });

  test.each([
    ['schemeYlGnBu', 'Yellow-Green-Blue'],
    ['schemePiYG', 'Pink-Yellow-Green']
  ] as const)('expands the hues in %s to %s', (id, label) => {
    expect(getColorSchemeLabel(id)).toBe(label);
  });

  test.each([
    ['quantitative schemes', QUANTITATIVE_COLOR_SCHEMES],
    ['categorical schemes', CATEGORICAL_COLOR_SCHEMES]
  ])('gives all %s a unique label', (_, ids) => {
    expect(new Set(ids.map(getColorSchemeLabel)).size).toBe(ids.length);
  });
});

describe('getColorRampLabel', () => {
  test.each([
    ['interpolateBlues', 'Blues'],
    ['interpolateSpectral', 'Spectral'],
    ['interpolateCubehelixDefault', 'Cubehelix Default']
  ] as const)('labels the named ramp %s as %s', (id, label) => {
    expect(getColorRampLabel(id)).toBe(label);
  });

  test.each([
    ['interpolateBrBG', 'Brown-Blue-Green'],
    ['interpolatePRGn', 'Purple-Green']
  ] as const)('expands the hues in %s to %s', (id, label) => {
    expect(getColorRampLabel(id)).toBe(label);
  });

  test('gives all ramps a unique label', () => {
    expect(new Set(QUANTITATIVE_COLOR_RAMPS.map(getColorRampLabel)).size).toBe(
      QUANTITATIVE_COLOR_RAMPS.length
    );
  });
});
