import { describe, expect, test } from 'vitest';

import { getColorSchemeLabel } from '#lib/utils/color/label.ts';
import { QUANTITATIVE_COLOR_RAMPS } from '#lib/utils/color/ramp.ts';
import {
  CATEGORICAL_COLOR_SCHEMES,
  QUANTITATIVE_COLOR_SCHEMES
} from '#lib/utils/color/scheme.ts';

describe('getColorSchemeLabel', () => {
  test.each([
    ['schemeBlues', 'Blues'],
    ['interpolateSpectral', 'Spectral'],
    ['interpolateCubehelixDefault', 'Cubehelix Default'],
    ['schemeCategory10', 'Category 10']
  ] as const)('labels the named scheme %s as %s', (id, label) => {
    expect(getColorSchemeLabel(id)).toBe(label);
  });

  test.each([
    ['schemeYlGnBu', 'Yellow-Green-Blue'],
    ['interpolateBrBG', 'Brown-Blue-Green'],
    ['interpolatePRGn', 'Purple-Green'],
    ['schemePiYG', 'Pink-Yellow-Green']
  ] as const)('expands the hues in %s to %s', (id, label) => {
    expect(getColorSchemeLabel(id)).toBe(label);
  });

  test.each([
    ['ramps', QUANTITATIVE_COLOR_RAMPS],
    ['quantitative schemes', QUANTITATIVE_COLOR_SCHEMES],
    ['categorical schemes', CATEGORICAL_COLOR_SCHEMES]
  ])('gives all %s a unique label', (_, ids) => {
    expect(new Set(ids.map(getColorSchemeLabel)).size).toBe(ids.length);
  });
});
