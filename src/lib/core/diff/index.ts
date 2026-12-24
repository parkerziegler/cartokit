import { get } from 'svelte/store';

import { patch } from '#lib/core/patch/index.ts';
import { recon } from '#lib/core/recon/index.ts';
import { diffs } from '#lib/state/diffs.svelte.ts';
import { history } from '#lib/state/history.svelte.ts';
import { ir } from '#lib/stores/ir.ts';
import type {
  CartoKitIR,
  CartoKitLayer,
  LayerType,
  Projection,
  QuantitativeColorScale,
  QuantitativeStepCount,
  VisualizationType
} from '#lib/types/index.ts';
import type {
  CategoricalColorScheme,
  QuantitativeColorRamp,
  QuantitativeColorScheme,
  RampDirection,
  SchemeDirection
} from '#lib/types/color.ts';
import type {
  CartoKitFlatGeobufSource,
  CartoKitGeoJSONSource,
  CartoKitGeoParquetSource,
  CartoKitPMTilesSource,
  CartoKitShapefileSource,
  CartoKitTableSource
} from '#lib/types/source.ts';

interface LayerDiff {
  layerId: CartoKitLayer['id'];
}

interface LayerTypeDiff extends LayerDiff {
  type: 'layer-type';
  payload: {
    sourceLayerType: LayerType;
    targetLayerType: LayerType;
  };
}

interface SourceLayerDiff extends LayerDiff {
  type: 'source-layer';
  payload: {
    sourceSourceLayerId: string;
    targetSourceLayerId: string;
  };
}

interface FillAttributeDiff extends LayerDiff {
  type: 'fill-attribute';
  payload: {
    attribute: string;
  };
}

interface FillColorDiff extends LayerDiff {
  type: 'fill-color';
  payload: {
    color: string;
  };
}

interface FillColorSchemeDiff extends LayerDiff {
  type: 'fill-color-scheme';
  payload: {
    scheme: QuantitativeColorScheme | CategoricalColorScheme;
  };
}

interface FillColorSchemeDirectionDiff extends LayerDiff {
  type: 'fill-color-scheme-direction';
  payload: {
    direction: SchemeDirection;
  };
}

interface FillClassificationMethodDiff extends LayerDiff {
  type: 'fill-classification-method';
  payload: {
    method: QuantitativeColorScale['type'];
  };
}

interface FillStepCountDiff extends LayerDiff {
  type: 'fill-step-count';
  payload: {
    count: QuantitativeStepCount;
  };
}

interface FillStepValueDiff extends LayerDiff {
  type: 'fill-step-value';
  payload: {
    step: number;
    value: number;
  };
}

interface FillOpacityDiff extends LayerDiff {
  type: 'fill-opacity';
  payload: {
    opacity: number;
  };
}

interface FillVisualizationTypeDiff extends LayerDiff {
  type: 'fill-visualization-type';
  payload: {
    visualizationType: VisualizationType;
  };
}

interface AddFillDiff extends LayerDiff {
  type: 'add-fill';
  payload: Record<string, never>;
}

interface RemoveFillDiff extends LayerDiff {
  type: 'remove-fill';
  payload: Record<string, never>;
}

interface StrokeColorDiff extends LayerDiff {
  type: 'stroke-color';
  payload: {
    color: string;
  };
}

interface StrokeWidthDiff extends LayerDiff {
  type: 'stroke-width';
  payload: {
    strokeWidth: number;
  };
}

interface StrokeOpacityDiff extends LayerDiff {
  type: 'stroke-opacity';
  payload: {
    opacity: number;
  };
}

interface AddStrokeDiff extends LayerDiff {
  type: 'add-stroke';
  payload: Record<string, never>;
}

interface RemoveStrokeDiff extends LayerDiff {
  type: 'remove-stroke';
  payload: Record<string, never>;
}

interface SizeAttributeDiff extends LayerDiff {
  type: 'size-attribute';
  payload: {
    attribute: string;
  };
}

interface SizeDiff extends LayerDiff {
  type: 'size';
  payload: {
    size: number;
  };
}

interface MinSizeDiff extends LayerDiff {
  type: 'min-size';
  payload: {
    minSize: number;
  };
}

interface MaxSizeDiff extends LayerDiff {
  type: 'max-size';
  payload: {
    maxSize: number;
  };
}

interface HeatmapOpacityDiff extends LayerDiff {
  type: 'heatmap-opacity';
  payload: {
    opacity: number;
  };
}

interface HeatmapRampDiff extends LayerDiff {
  type: 'heatmap-ramp';
  payload: {
    ramp: QuantitativeColorRamp;
  };
}

interface HeatmapRampDirectionDiff extends LayerDiff {
  type: 'heatmap-ramp-direction';
  payload: {
    direction: RampDirection;
  };
}

interface HeatmapWeightTypeDiff extends LayerDiff {
  type: 'heatmap-weight-type';
  payload: {
    weightType: 'Constant' | 'Quantitative';
  };
}

interface HeatmapWeightAttributeDiff extends LayerDiff {
  type: 'heatmap-weight-attribute';
  payload: {
    attribute: string;
  };
}

interface FillColorRampDiff extends LayerDiff {
  type: 'fill-color-ramp';
  payload: {
    ramp: QuantitativeColorRamp;
  };
}

interface FillColorRampDirectionDiff extends LayerDiff {
  type: 'fill-color-ramp-direction';
  payload: {
    direction: RampDirection;
  };
}

interface HeatmapWeightMinDiff extends LayerDiff {
  type: 'heatmap-weight-min';
  payload: {
    min: number;
  };
}

interface HeatmapWeightMaxDiff extends LayerDiff {
  type: 'heatmap-weight-max';
  payload: {
    max: number;
  };
}

interface HeatmapWeightValueDiff extends LayerDiff {
  type: 'heatmap-weight-value';
  payload: {
    value: number;
  };
}

interface LayerVisibilityDiff extends LayerDiff {
  type: 'layer-visibility';
  payload: {
    visible: boolean;
  };
}

interface LayerTooltipVisibilityDiff extends LayerDiff {
  type: 'layer-tooltip-visibility';
  payload: {
    visible: boolean;
  };
}

interface AddLayerDiff extends LayerDiff {
  type: 'add-layer';
  payload:
    | (Pick<CartoKitFlatGeobufSource, 'type' | 'location'> & {
        displayName: string;
      })
    | (Pick<CartoKitGeoJSONSource, 'type' | 'location'> & {
        displayName: string;
      })
    | (Pick<CartoKitGeoParquetSource, 'type' | 'location'> & {
        displayName: string;
      })
    | (Pick<CartoKitPMTilesSource, 'type' | 'location'> & {
        displayName: string;
      })
    | (Pick<CartoKitShapefileSource, 'type' | 'location'> & {
        displayName: string;
      })
    | (Pick<CartoKitTableSource, 'type' | 'location'> & {
        displayName: string;
      });
}

export type RemoveLayerStrategy = 'soft' | 'hard';

interface RemoveLayerDiff extends LayerDiff {
  type: 'remove-layer';
  payload: {
    sourceLayerType: LayerType;
    strategy: RemoveLayerStrategy;
  };
}

interface RenameLayerDiff extends LayerDiff {
  type: 'rename-layer';
  payload: {
    displayName: string;
  };
}

interface UpdateBufferDistanceDiff extends LayerDiff {
  type: 'update-buffer-distance';
  payload: {
    distance: number;
  };
}

interface BasemapDiff {
  type: 'basemap';
  payload: CartoKitIR['basemap'];
}

interface ZoomDiff {
  type: 'zoom';
  payload: {
    zoom: number;
  };
}

interface CenterDiff {
  type: 'center';
  payload: {
    center: {
      lng: number;
      lat: number;
    };
  };
}

interface PitchDiff {
  type: 'pitch';
  payload: {
    pitch: number;
  };
}

interface BearingDiff {
  type: 'bearing';
  payload: {
    bearing: number;
  };
}

interface ProjectionDiff {
  type: 'projection';
  payload: {
    projection: Projection;
  };
}

interface UnknownDiff {
  type: 'unknown';
  payload: Record<string, never>;
}

interface ErrorDiff {
  type: 'error';
  payload: Record<string, never>;
}

export type CartoKitDiff =
  | LayerTypeDiff
  | SourceLayerDiff
  | FillAttributeDiff
  | FillColorDiff
  | FillColorSchemeDiff
  | FillColorSchemeDirectionDiff
  | FillColorRampDiff
  | FillColorRampDirectionDiff
  | FillClassificationMethodDiff
  | FillStepCountDiff
  | FillStepValueDiff
  | FillVisualizationTypeDiff
  | FillOpacityDiff
  | AddFillDiff
  | RemoveFillDiff
  | StrokeColorDiff
  | StrokeWidthDiff
  | StrokeOpacityDiff
  | AddStrokeDiff
  | RemoveStrokeDiff
  | SizeAttributeDiff
  | SizeDiff
  | MinSizeDiff
  | MaxSizeDiff
  | HeatmapOpacityDiff
  | HeatmapRampDiff
  | HeatmapRampDirectionDiff
  | HeatmapWeightTypeDiff
  | HeatmapWeightAttributeDiff
  | HeatmapWeightMinDiff
  | HeatmapWeightMaxDiff
  | HeatmapWeightValueDiff
  | LayerVisibilityDiff
  | LayerTooltipVisibilityDiff
  | AddLayerDiff
  | RemoveLayerDiff
  | RenameLayerDiff
  | UpdateBufferDistanceDiff
  | BasemapDiff
  | ZoomDiff
  | CenterDiff
  | PitchDiff
  | BearingDiff
  | ProjectionDiff
  | UnknownDiff
  | ErrorDiff;

/**
 * Apply a {@link CartoKitDiff} to the current {@link CartoKitIR}, triggering
 * the patch-reconciliation procedure.
 *
 * @param execute The {@link CartoKitDiff} to apply.
 * @param triggeredByUndo Whether the active {@link CartoKitDiff} was triggered
 * by an undo operation.
 */
export async function applyDiff(
  execute: CartoKitDiff,
  triggeredByUndo = false
): Promise<void> {
  const currentIR = get(ir);

  // Patch the current IR. We use in-place mutation to avoid deep copying the
  // IR, which would involve copying all GeoJSON data on every update. In
  // addition, we derive the inverse diff as part of the patch operation.
  const invert = await patch(execute, currentIR);

  // Reconcile the map based on the patched IR.
  await recon(execute, currentIR);

  // If the diff was triggered by undo, push the diff to the redo stack.
  // All normally applied diffs are pushed to the undo stack.
  if (triggeredByUndo) {
    history.redo.push({
      execute: invert,
      invert: execute
    });
  } else {
    history.undo.push({
      execute,
      invert
    });
  }

  ir.set(currentIR);

  // Track diffs as they are applied, excluding center, zoom, pitch, and
  // bearing diffs.
  if (!['center', 'zoom', 'pitch', 'bearing'].includes(execute.type)) {
    diffs.push(execute);
  }
}
