<script lang="ts">
  import ColorSchemeSelect from '#lib/components/color/ColorSchemeSelect.svelte';
  import AttributeSelect from '#lib/components/data/AttributeSelect.svelte';
  import type { CategoricalFill } from '#lib/types/index.ts';

  interface Props {
    fill: CategoricalFill;
    layerId: string;
  }

  let { fill, layerId }: Props = $props();
</script>

<AttributeSelect
  {layerId}
  attributeKind={fill.type}
  selected={fill.attribute}
  channel="fill"
/>
<ColorSchemeSelect {layerId} opacity={fill.opacity} scale={fill.scale} />
