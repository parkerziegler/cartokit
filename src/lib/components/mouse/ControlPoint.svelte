<script module>
  export interface ControlPoint {
    direction: Direction;
    lat: number;
    lng: number;
  }
</script>

<script lang="ts">
  import { Marker, type MarkerDragEvent } from 'maplibre-gl';

  import { onMount, type Snippet } from 'svelte';
  import { map } from '#lib/state/map.svelte.ts';
  import { ir } from '#lib/stores/ir.ts';
  import type { Direction } from '#lib/types/transformation.ts';
  import { DEFAULT_SELECTION_COLOR } from '#lib/utils/constants.ts';
  import {
    constrainToAxis,
    offsetAlongAxis,
    signedDistanceAlongAxis
  } from '#lib/utils/transformation.ts';

  interface Props extends ControlPoint {
    children?: Snippet;
    delta: number;
    ondrag: (delta: number) => Promise<void>;
    ondragend: (delta: number) => Promise<void>;
  }

  let {
    delta = $bindable(0),
    direction,
    lat,
    lng,
    ondrag,
    ondragend,
    children
  }: Props = $props();

  let hideTooltip = $state<string[]>([]);

  function onDragStart() {
    ir.update((ir) => {
      for (const layer of Object.values(ir.layers)) {
        if (layer.layout.tooltip.visible) {
          layer.layout.tooltip.visible = false;
          hideTooltip.push(layer.id);
        }
      }

      hideTooltip = Object.values(ir.layers).reduce<string[]>((acc, layer) => {
        if (layer.layout.tooltip.visible) {
          layer.layout.tooltip.visible = false;
          return [...acc, layer.id];
        }

        return acc;
      }, []);

      return ir;
    });
  }

  async function onDrag(e: MarkerDragEvent) {
    const target = constrainToAxis(direction, [lng, lat], e.target.getLngLat());
    e.target.setLngLat(target);

    delta = Math.round(signedDistanceAlongAxis(direction, [lng, lat], target));

    await ondrag(delta);
  }

  async function onDragEnd(e: MarkerDragEvent) {
    const target = constrainToAxis(direction, [lng, lat], e.target.getLngLat());
    e.target.setLngLat(target);

    delta = Math.round(signedDistanceAlongAxis(direction, [lng, lat], target));

    if (delta === 0) {
      return;
    }

    await ondragend(delta);

    hideTooltip = [];
  }

  let container: HTMLDivElement;
  let marker: Marker;

  onMount(() => {
    marker = new Marker({
      element: container,
      draggable: true,
      anchor: 'center'
    })
      .setLngLat([lng, lat])
      .addTo(map.value!);

    marker.on('dragstart', onDragStart);
    marker.on('drag', onDrag);
    marker.on('dragend', onDragEnd);

    return () => {
      marker.off('dragstart', onDragStart);
      marker.off('drag', onDrag);
      marker.off('dragend', onDragEnd);
      marker.remove();
    };
  });

  $effect(() => {
    const position = offsetAlongAxis(direction, [lng, lat], delta);
    marker.setLngLat(position);
  });
</script>

<div bind:this={container} data-testid="control-point-{direction}">
  <svg
    width="8"
    height="8"
    viewBox="0 0 8 8"
    style="anchor-name: --control-point-{direction};"
  >
    <rect
      x="0.5"
      y="0.5"
      width="7"
      height="7"
      fill="#ffffff"
      stroke={DEFAULT_SELECTION_COLOR}
      stroke-width="1"
    />
  </svg>
  {@render children?.()}
</div>
