<script lang="ts">
  import CirclesIcon from '#lib/components/icons/CirclesIcon.svelte';
  import NumberInput from '#lib/components/shared/NumberInput.svelte';
  import RangeInput from '#lib/components/shared/RangeInput.svelte';
  import Separator from '#lib/components/shared/Separator.svelte';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';

  interface Props {
    'aria-label': string;
    layerId: string;
    size: number;
  }

  let { 'aria-label': ariaLabel, layerId, size }: Props = $props();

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
  <div class="flex gap-1">
    <div class="text-slate-400">
      <CirclesIcon />
    </div>
    <NumberInput
      aria-label={ariaLabel}
      min={1}
      onchange={onSizeChange}
      value={size}
    />
  </div>
  <Separator class="-my-1.5 ml-auto" />
  <RangeInput
    aria-label={ariaLabel}
    max={250}
    min={1}
    onchange={onSizeChange}
    value={size}
  />
</div>
