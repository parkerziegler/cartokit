<script lang="ts">
  import ColorRampSelect from '#lib/components/color/ColorRampSelect.svelte';
  import ColorSchemeSelect from '#lib/components/color/ColorSchemeSelect.svelte';
  import AttributeSelect from '#lib/components/data/AttributeSelect.svelte';
  import ClassificationMethodSelect from '#lib/components/scale/ClassificationMethodSelect.svelte';
  import StepsSelect from '#lib/components/scale/StepCountSelect.svelte';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';
  import type { QuantitativeFill } from '#lib/types/index.ts';

  interface Props {
    fill: QuantitativeFill;
    layerId: string;
  }

  let { fill, layerId }: Props = $props();

  async function onOpacityChange(opacity: number) {
    const diff: CartoKitDiff = {
      type: 'fill-opacity',
      layerId,
      payload: { opacity }
    };

    await applyDiff(diff);
  }
</script>

<div class="grid grid-cols-[minmax(0,1fr)_min-content_min-content] gap-2">
  <AttributeSelect
    {layerId}
    attributeKind={fill.type}
    selected={fill.attribute}
    channel="fill"
  />
  <ClassificationMethodSelect
    {layerId}
    attribute={fill.attribute}
    scale={fill.scale}
  />
  {#if fill.scale.type !== 'Continuous'}
    <StepsSelect {layerId} scale={fill.scale} />
  {/if}
</div>
{#if fill.scale.type === 'Continuous'}
  <ColorRampSelect
    channel="fill-color"
    {layerId}
    opacity={fill.opacity}
    {onOpacityChange}
    ramp={fill.scale.interpolator}
  />
{:else}
  <ColorSchemeSelect
    {layerId}
    opacity={fill.opacity}
    {onOpacityChange}
    scale={fill.scale}
  />
{/if}
