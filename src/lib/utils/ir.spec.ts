import { expect, test } from 'vitest';

import type { CartoKitIR } from '#lib/types/index.ts';
import {
  DEFAULT_OPACITY,
  DEFAULT_SIZE,
  DEFAULT_STROKE_OPACITY,
  DEFAULT_STROKE_WIDTH
} from '#lib/utils/constants.ts';
import { getTransitiveLayerDescendants } from '#lib/utils/ir.ts';

const ir: CartoKitIR = {
  center: [-98.35, 39.5],
  zoom: 4,
  pitch: 0,
  bearing: 0,
  basemap: {
    url: 'https://tiles.stadiamaps.com/styles/stamen_toner_lite.json',
    provider: 'Stamen',
    mode: 'light',
    beforeId: 'road-label'
  },
  projection: 'mercator',
  layers: {
    base__3f4gh1: {
      type: 'Point',
      id: 'base__3f4gh1',
      displayName: 'Base',
      source: {
        type: 'geojson',
        location: {
          type: 'api',
          url: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_month.geojson'
        },
        table: {
          columns: [],
          geometryColumn: 'geom'
        }
      },
      style: {
        size: DEFAULT_SIZE,
        fill: {
          type: 'Constant',
          color: '#f2df16',
          opacity: 1,
          visible: true
        },
        stroke: {
          type: 'Constant',
          color: '#ffffff',
          opacity: 1,
          visible: true,
          width: 1
        }
      },
      layout: {
        deleted: false,
        visible: true,
        z: 0,
        tooltip: {
          visible: true
        }
      }
    },
    buffer__218fk1: {
      type: 'Polygon',
      id: 'buffer__218fk1',
      displayName: 'Base (Buffers)',
      source: {
        type: 'table',
        location: {
          type: 'table',
          parentLayerId: 'base__3f4gh1',
          transformation: {
            type: 'Buffer',
            args: {
              distance: 1000
            }
          }
        },
        table: {
          columns: [],
          geometryColumn: 'geom'
        }
      },
      style: {
        fill: {
          type: 'Constant',
          color: '#1f78b4',
          opacity: DEFAULT_OPACITY,
          visible: true
        },
        stroke: {
          type: 'Constant',
          color: '#1f78b4',
          opacity: DEFAULT_STROKE_OPACITY,
          visible: true,
          width: DEFAULT_STROKE_WIDTH
        }
      },
      layout: {
        deleted: false,
        visible: true,
        z: 1,
        tooltip: {
          visible: true
        }
      }
    },
    envelope__94jxla: {
      type: 'Polygon',
      id: 'envelope__94jxla',
      displayName: 'Base (Buffers) (Envelopes)',
      source: {
        type: 'table',
        location: {
          type: 'table',
          parentLayerId: 'buffer__218fk1',
          transformation: {
            type: 'Envelope',
            args: {}
          }
        },
        table: {
          columns: [],
          geometryColumn: 'geom'
        }
      },
      style: {
        fill: {
          type: 'Constant',
          color: '#33a02c',
          opacity: DEFAULT_OPACITY,
          visible: true
        },
        stroke: {
          type: 'Constant',
          color: '#33a02c',
          opacity: DEFAULT_STROKE_OPACITY,
          visible: true,
          width: DEFAULT_STROKE_WIDTH
        }
      },
      layout: {
        deleted: false,
        visible: true,
        z: 2,
        tooltip: {
          visible: true
        }
      }
    }
  }
};

test.describe('ir', () => {
  test('should compute the transitive set of dependants for a given layer', () => {
    expect(
      Array.from(getTransitiveLayerDescendants(ir, 'base__3f4gh1'))
    ).toEqual(['buffer__218fk1', 'envelope__94jxla']);
  });

  test('should include soft-deleted dependants whose data is still required', () => {
    const softDeletedIR = structuredClone(ir);
    softDeletedIR.layers.envelope__94jxla.layout.deleted = true;
    softDeletedIR.layers.centroid__7hq2mz = {
      ...softDeletedIR.layers.base__3f4gh1,
      id: 'centroid__7hq2mz',
      displayName: 'Base (Buffers) (Envelopes) (Centroids)',
      source: {
        type: 'table',
        location: {
          type: 'table',
          parentLayerId: 'envelope__94jxla',
          transformation: {
            type: 'Centroid',
            args: {}
          }
        },
        table: {
          columns: [],
          geometryColumn: 'geom'
        }
      }
    };

    expect(
      Array.from(getTransitiveLayerDescendants(softDeletedIR, 'base__3f4gh1'))
    ).toEqual(['buffer__218fk1', 'envelope__94jxla', 'centroid__7hq2mz']);
  });

  test('should exclude soft-deleted dependants whose data is not required', () => {
    const softDeletedIR = structuredClone(ir);
    softDeletedIR.layers.envelope__94jxla.layout.deleted = true;

    expect(
      Array.from(getTransitiveLayerDescendants(softDeletedIR, 'base__3f4gh1'))
    ).toEqual(['buffer__218fk1']);
  });
});
