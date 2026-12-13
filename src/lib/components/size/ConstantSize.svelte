<script lang="ts">
  import NumberInput from '#lib/components/shared/NumberInput.svelte';
  import RangeInput from '#lib/components/shared/RangeInput.svelte';
  import Separator from '#lib/components/shared/Separator.svelte';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';

  interface Props {
    layerId: string;
    size: number;
  }

  let { layerId, size }: Props = $props();

  async function onSizeChange(value: number) {
    const diff: CartoKitDiff = {
      type: 'size',
      layerId,
      payload: {
        size: value
      }
    };

    await applyDiff(diff);
  }
</script>

<div class="ck-field flex gap-2">
  <NumberInput min={1} onchange={onSizeChange} value={size} />
  <Separator class="-my-1.5 ml-auto" />
  <RangeInput max={Infinity} min={1} onchange={onSizeChange} value={size} />
</div>
