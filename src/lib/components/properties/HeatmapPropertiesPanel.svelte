<script lang="ts">
  import HeatmapWeight from '#lib/components/weight/HeatmapWeight.svelte';
  import ColorRampSelect from '#lib/components/color/ColorRampSelect.svelte';
  import MenuItem from '#lib/components/shared/MenuItem.svelte';
  import ConstantSize from '#lib/components/size/ConstantSize.svelte';
  import type { CartoKitHeatmapLayer } from '#lib/types/index.ts';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';

  interface Props {
    layer: CartoKitHeatmapLayer;
  }

  let { layer }: Props = $props();

  async function onOpacityChange(opacity: number) {
    const diff: CartoKitDiff = {
      type: 'heatmap-opacity',
      layerId: layer.id,
      payload: { opacity }
    };

    await applyDiff(diff);
  }
</script>

<MenuItem title="Radius">
  <ConstantSize
    label="Radius"
    layerId={layer.id}
    size={layer.style.heatmap.radius}
  />
</MenuItem>
<MenuItem title="Fill">
  <ColorRampSelect
    layerId={layer.id}
    channel="heatmap-color"
    opacity={layer.style.heatmap.opacity}
    {onOpacityChange}
    ramp={layer.style.heatmap.ramp}
  />
</MenuItem>
<MenuItem title="Weight">
  <HeatmapWeight {layer} />
</MenuItem>
