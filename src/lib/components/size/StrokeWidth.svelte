<script lang="ts">
  import NumberInput from '#lib/components/shared/NumberInput.svelte';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';
  import StrokeWidthIcon from '../icons/StrokeWidthIcon.svelte';

  interface Props {
    layerId: string;
    width: number;
  }

  let { layerId, width }: Props = $props();

  async function onStrokeWidthChange(value: number) {
    const diff: CartoKitDiff = {
      type: 'stroke-width',
      layerId,
      payload: {
        strokeWidth: value
      }
    };

    await applyDiff(diff);
  }
</script>

<div class="ck-field flex gap-1">
  <div class="text-slate-400">
    <StrokeWidthIcon />
  </div>
  <NumberInput
    id="stroke-width-input"
    aria-label="Stroke Width"
    value={width}
    onchange={onStrokeWidthChange}
    size={2}
  />
</div>
