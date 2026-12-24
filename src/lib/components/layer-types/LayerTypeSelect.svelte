<script lang="ts">
  import Select from '#lib/components/shared/Select.svelte';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';
  import { catalog } from '#lib/state/catalog.svelte.ts';
  import { error } from '#lib/state/error.svelte.ts';
  import type { CartoKitLayer, LayerType } from '#lib/types/index.ts';
  import {
    SIMPLE_FEATURES_GEOMETRY_TYPES_TO_LAYER_TYPES,
    PMTILES_GEOMETRY_TYPES_TO_LAYER_TYPES
  } from '#lib/utils/layer.ts';

  interface Props {
    layer: CartoKitLayer;
  }

  let { layer }: Props = $props();

  let options = $derived(
    (getLayerTypes(layer) ?? []).map((type) => ({
      value: type,
      label: type
    }))
  );

  function getLayerTypes(layer: CartoKitLayer) {
    const entry = catalog.value[layer.id];

    switch (entry.type) {
      case 'flatgeobuf':
      case 'geojson':
      case 'geoparquet':
      case 'shapefile':
      case 'table': {
        return SIMPLE_FEATURES_GEOMETRY_TYPES_TO_LAYER_TYPES.get(
          entry.geometryType
        );
      }
      case 'pmtiles': {
        return PMTILES_GEOMETRY_TYPES_TO_LAYER_TYPES.get(entry.geometryType);
      }
    }
  }

  async function onLayerTypeChange(
    event: Event & { currentTarget: EventTarget & HTMLSelectElement }
  ) {
    const diff: CartoKitDiff = {
      type: 'layer-type',
      layerId: layer.id,
      payload: {
        sourceLayerType: layer.type,
        targetLayerType: event.currentTarget.value as LayerType
      }
    };

    try {
      await applyDiff(diff);
    } catch (e) {
      error.set(
        e instanceof Error ? e.message : 'Failed to change layer type.'
      );
    }
  }
</script>

<Select
  id="layer-type-select"
  aria-label="Layer Type"
  onchange={onLayerTypeChange}
  {options}
  selected={layer.type}
/>
