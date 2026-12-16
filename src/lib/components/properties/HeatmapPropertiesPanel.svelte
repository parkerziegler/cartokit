<script lang="ts">
  import ColorRampSelect from '#lib/components/color/ColorRampSelect.svelte';
  import MenuItem from '#lib/components/shared/MenuItem.svelte';
  import ConstantSize from '#lib/components/size/ConstantSize.svelte';
  import HeatmapWeight from '#lib/components/weight/HeatmapWeight.svelte';
  import type { CartoKitHeatmapLayer } from '#lib/types/index.ts';

  interface Props {
    layer: CartoKitHeatmapLayer;
  }

  let { layer }: Props = $props();
</script>

<MenuItem title="Radius">
  <ConstantSize
    aria-label="Heatmap Radius"
    layerId={layer.id}
    size={layer.style.heatmap.radius}
  />
</MenuItem>
<MenuItem title="Fill">
  <ColorRampSelect
    channel="heatmap"
    layerId={layer.id}
    opacity={layer.style.heatmap.opacity}
    ramp={layer.style.heatmap.ramp}
  />
</MenuItem>
<MenuItem title="Weight">
  <HeatmapWeight {layer} />
</MenuItem>
