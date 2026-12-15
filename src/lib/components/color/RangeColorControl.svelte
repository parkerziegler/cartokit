<script lang="ts">
  import ColorRampSelect from '#lib/components/color/ColorRampSelect.svelte';
  import ColorSchemeSelect from '#lib/components/color/ColorSchemeSelect.svelte';
  import AttributeSelect from '#lib/components/data/AttributeSelect.svelte';
  import ClassificationMethodSelect from '#lib/components/scale/ClassificationMethodSelect.svelte';
  import StepsSelect from '#lib/components/scale/StepCountSelect.svelte';
  import type { QuantitativeFill } from '#lib/types/index.ts';

  interface Props {
    fill: QuantitativeFill;
    layerId: string;
  }

  let { fill, layerId }: Props = $props();
</script>

<div class="grid grid-cols-[minmax(0,1fr)_min-content_min-content] gap-2">
  <AttributeSelect
    attributeKind={fill.type}
    channel="fill"
    {layerId}
    selected={fill.attribute}
  />
  <ClassificationMethodSelect
    attribute={fill.attribute}
    {layerId}
    scale={fill.scale}
  />
  {#if fill.scale.type !== 'Continuous'}
    <StepsSelect {layerId} scale={fill.scale} />
  {/if}
</div>
{#if fill.scale.type === 'Continuous'}
  <ColorRampSelect
    channel="fill"
    {layerId}
    opacity={fill.opacity}
    ramp={fill.scale.interpolator}
  />
{:else}
  <ColorSchemeSelect {layerId} opacity={fill.opacity} scale={fill.scale} />
{/if}
