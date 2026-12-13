<script lang="ts">
  import ConstantColorControl from '#lib/components/color/ConstantColorControl.svelte';
  import MenuItem from '#lib/components/shared/MenuItem.svelte';
  import StrokeWidth from '#lib/components/size/StrokeWidth.svelte';
  import type { CartoKitLineLayer } from '#lib/types/index.ts';

  interface Props {
    layer: CartoKitLineLayer;
  }

  let { layer }: Props = $props();
</script>

<MenuItem title="Stroke">
  <div class="flex items-end gap-2">
    <ConstantColorControl
      channel="stroke"
      color={layer.style.stroke.color}
      layerId={layer.id}
      layerType={layer.type}
      opacity={layer.style.stroke.opacity}
    />
    <StrokeWidth layerId={layer.id} width={layer.style.stroke.width} />
  </div>
</MenuItem>
