<script lang="ts">
  import ChannelModifier from '#lib/components/color/ChannelModifier.svelte';
  import CategoricalColorControl from '#lib/components/color/CategoricalColorControl.svelte';
  import ConstantColorControl from '#lib/components/color/ConstantColorControl.svelte';
  import RangeColorControl from '#lib/components/color/RangeColorControl.svelte';
  import VisualizationTypeSelect from '#lib/components/scale/VisualizationTypeSelect.svelte';
  import MenuItem from '#lib/components/shared/MenuItem.svelte';
  import ConstantSize from '#lib/components/size/ConstantSize.svelte';
  import StrokeWidth from '#lib/components/size/StrokeWidth.svelte';
  import type { CartoKitPointLayer } from '#lib/types/index.ts';

  interface Props {
    layer: CartoKitPointLayer;
  }

  let { layer }: Props = $props();
</script>

<MenuItem title="Size">
  <ConstantSize
    aria-label="Point Size"
    layerId={layer.id}
    size={layer.style.size}
  />
</MenuItem>
<MenuItem title="Fill">
  {#if layer.style.fill.visible}
    <VisualizationTypeSelect
      layerId={layer.id}
      layerType={layer.type}
      visualizationType={layer.style.fill.type}
    />
    {#if layer.style.fill.type === 'Constant'}
      <ConstantColorControl
        channel="fill"
        color={layer.style.fill.color}
        layerId={layer.id}
        layerType={layer.type}
        opacity={layer.style.fill.opacity}
      />
    {:else if layer.style.fill.type === 'Quantitative'}
      <RangeColorControl fill={layer.style.fill} layerId={layer.id} />
    {:else}
      <CategoricalColorControl fill={layer.style.fill} layerId={layer.id} />
    {/if}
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
