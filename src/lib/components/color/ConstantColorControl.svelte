<script lang="ts">
  import ColorInput from '#lib/components/shared/ColorInput.svelte';
  import HexInput from '#lib/components/shared/HexInput.svelte';
  import OpacityInput from '#lib/components/shared/OpacityInput.svelte';
  import Separator from '#lib/components/shared/Separator.svelte';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';
  import { map } from '#lib/state/map.svelte.ts';
  import type { LayerType } from '#lib/types/index.ts';

  interface Props {
    channel: 'fill' | 'stroke';
    color: string;
    layerId: string;
    layerType: LayerType;
    opacity: number;
  }

  let { channel, color, layerId, layerType, opacity }: Props = $props();

  const LABELS: Record<Props['channel'], string> = {
    fill: 'Fill',
    stroke: 'Stroke'
  };

  let label = $derived(LABELS[channel]);

  function previewColor(
    channel: Props['channel'],
    layerId: string,
    layerType: LayerType,
    color: string
  ) {
    switch (layerType) {
      case 'Point':
      case 'Proportional Symbol':
        map.value!.setPaintProperty(
          layerId,
          channel === 'fill' ? 'circle-color' : 'circle-stroke-color',
          color
        );
        break;
      case 'Choropleth':
      case 'Polygon':
        if (channel === 'fill') {
          map.value!.setPaintProperty(layerId, 'fill-color', color);
        } else {
          map.value!.setPaintProperty(`${layerId}-stroke`, 'line-color', color);
        }
        break;
      case 'Line':
        if (channel === 'stroke') {
          map.value!.setPaintProperty(layerId, 'line-color', color);
        }
        break;
      case 'Heatmap':
        break;
    }
  }

  function onColorInput(color: string) {
    previewColor(channel, layerId, layerType, color);
  }

  async function onColorChange(color: string) {
    const diff: CartoKitDiff = {
      type: `${channel}-color`,
      layerId,
      payload: { color }
    };

    await applyDiff(diff);
  }

  async function onOpacityChange(opacity: number) {
    const diff: CartoKitDiff = {
      type: `${channel}-opacity`,
      layerId,
      payload: { opacity }
    };

    await applyDiff(diff);
  }
</script>

<div class="ck-field flex flex-1 items-center gap-2">
  <ColorInput
    bind:color
    id="{channel}-color-color-input"
    aria-label="{label} Color"
    onchange={onColorChange}
    oninput={onColorInput}
  />
  <HexInput
    bind:color
    id="{channel}-color-text-input"
    aria-label="{label} Hex Color"
    onchange={onColorChange}
  />
  <Separator class="-my-1.5 ml-auto" />
  <OpacityInput
    bind:opacity
    id="{channel}-opacity-input"
    aria-label="{label} Opacity"
    onchange={onOpacityChange}
  />
</div>
