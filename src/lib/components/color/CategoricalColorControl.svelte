<script lang="ts">
  import ColorSchemeSelect from '#lib/components/color/ColorSchemeSelect.svelte';
  import AttributeSelect from '#lib/components/data/AttributeSelect.svelte';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';
  import type { CategoricalFill } from '#lib/types/index.ts';

  interface Props {
    fill: CategoricalFill;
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

<AttributeSelect
  {layerId}
  attributeKind={fill.type}
  selected={fill.attribute}
  channel="fill"
/>
<ColorSchemeSelect
  {layerId}
  opacity={fill.opacity}
  {onOpacityChange}
  scale={fill.scale}
/>
