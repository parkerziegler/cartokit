<script lang="ts">
  import * as d3 from 'd3';

  import type {
    CategoricalFill,
    ConstantStroke,
    LayerType
  } from '#lib/types/index.ts';
  import { materializeColorScheme } from '#lib/utils/color.ts';

  interface Props {
    fill: CategoricalFill;
    stroke: ConstantStroke;
    layerType: LayerType;
    visible: boolean;
  }

  let { fill, stroke, layerType, visible }: Props = $props();

  let entries = $derived(
    d3[fill.scale.scheme.id].length < fill.scale.categories.length
      ? fill.scale.categories
          .slice(0, d3[fill.scale.scheme.id].length)
          .concat('Other')
      : fill.scale.categories
  );
  let colors = $derived(
    materializeColorScheme(
      fill.scale.scheme.id,
      fill.scale.scheme.direction,
      entries.length
    )
  );
</script>

<div class={['flex flex-col gap-2', visible ? 'opacity-100' : 'opacity-75']}>
  <p class="font-semibold">{fill.attribute} ↓</p>
  <ul class="flex flex-col gap-1">
    {#each entries as category, i (category)}
      <li class="flex gap-2">
        {#if layerType === 'Choropleth'}
          <svg height="16" viewBox="0 0 32 16" width="32">
            <rect
              fill={colors[i]}
              fill-opacity={fill.opacity}
              height="16"
              stroke={stroke.visible ? stroke.color : 'none'}
              stroke-opacity={stroke.visible ? stroke.opacity : 0}
              stroke-width={stroke.visible ? stroke.width : 0}
              width="32"
              x="0"
              y="0"
            />
          </svg>
        {:else if layerType === 'Proportional Symbol' || layerType === 'Point'}
          <svg height="16" viewBox="0 0 16 16" width="16">
            <circle
              cx="8"
              cy="8"
              fill={colors[i]}
              fill-opacity={fill.opacity}
              r="7"
              stroke={stroke.visible ? stroke.color : 'none'}
              stroke-opacity={stroke.visible ? stroke.opacity : 0}
              stroke-width={stroke.visible ? stroke.width : 0}
            />
          </svg>
        {/if}
        <span class="text-3xs">{category}</span>
      </li>
    {/each}
  </ul>
</div>
