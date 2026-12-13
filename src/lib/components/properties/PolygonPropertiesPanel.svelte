<script lang="ts">
  import ChannelModifier from '#lib/components/color/ChannelModifier.svelte';
  import ConstantColorControl from '#lib/components/color/ConstantColorControl.svelte';
  import MenuItem from '#lib/components/shared/MenuItem.svelte';
  import StrokeWidth from '#lib/components/size/StrokeWidth.svelte';
  import type { CartoKitPolygonLayer } from '#lib/types/index.ts';

  interface Props {
    layer: CartoKitPolygonLayer;
  }

  let { layer }: Props = $props();
</script>

<MenuItem title="Fill">
  {#if layer.style.fill.visible}
    <ConstantColorControl
      channel="fill"
      color={layer.style.fill.color}
      layerId={layer.id}
      layerType={layer.type}
      opacity={layer.style.fill.opacity}
    />
  {/if}
  {#snippet action()}
    <ChannelModifier
      channel="fill"
      layerId={layer.id}
      visible={layer.style.fill.visible}
    />
  {/snippet}
</MenuItem>
<MenuItem title="Stroke">
  {#if layer.style.stroke.visible}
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
  {/if}
  {#snippet action()}
    <ChannelModifier
      channel="stroke"
      layerId={layer.id}
      visible={layer.style.stroke.visible}
    />
  {/snippet}
</MenuItem>
