<script lang="ts">
  import type { CartoKitLineLayer } from '#lib/types/index.ts';
  import { formatFeatureCount } from '#lib/utils/formatters/feature.ts';

  interface Props {
    layer: CartoKitLineLayer;
  }

  let { layer }: Props = $props();
</script>

<div
  class={[
    'ml-8 flex items-center gap-2',
    layer.layout.visible ? 'opacity-100' : 'opacity-75'
  ]}
>
  <svg
    height={layer.style.stroke.width}
    viewBox="0 0 16 {layer.style.stroke.width}"
    width="16"
  >
    <line
      stroke={layer.style.stroke.color}
      stroke-opacity={layer.style.stroke.opacity}
      stroke-width={layer.style.stroke.width}
      x1="0"
      x2="16"
      y1={layer.style.stroke.width / 2}
      y2={layer.style.stroke.width / 2}
    />
  </svg>
  <span>{formatFeatureCount(layer.id)}</span>
</div>
