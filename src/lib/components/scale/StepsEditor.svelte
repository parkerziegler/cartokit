<script lang="ts">
  import NumberInput from '#lib/components/shared/NumberInput.svelte';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';
  import { catalog } from '#lib/state/catalog.svelte.ts';
  import type {
    ContinuousColorScale,
    QuantitativeColorScale
  } from '#lib/types/index.ts';
  import type { QuantitativeAttributeEntry } from '#lib/types/catalog.ts';
  import { materializeColorScheme } from '#lib/utils/color.ts';

  interface Props {
    layerId: string;
    attribute: string;
    scale: Exclude<QuantitativeColorScale, ContinuousColorScale>;
  }

  let { layerId, attribute, scale }: Props = $props();
  let { min, max } = $derived(
    catalog.value[layerId].attributes[attribute] as QuantitativeAttributeEntry
  );
  let colors = $derived(
    materializeColorScheme(scale.scheme.id, scale.scheme.direction, scale.steps)
  );

  async function onThresholdChange(step: number, value: number) {
    const diff: CartoKitDiff = {
      type: 'fill-step-value',
      layerId,
      payload: {
        step,
        value
      }
    };

    await applyDiff(diff);
  }
</script>

<div class="flex flex-col gap-2 px-4 pb-4 text-xs" data-testid="breaks-editor">
  {#each [min, ...scale.thresholds] as threshold, i (threshold)}
    <div
      class="ck-field grid grid-cols-[1rem_minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 tabular-nums"
    >
      <span style="background-color: {colors[i]};" class="h-4 w-4 rounded-sm"
      ></span>
      <NumberInput
        aria-label="Step {i + 1} Min"
        disabled={i === 0}
        {max}
        {min}
        onchange={(value) => onThresholdChange(i - 1, value)}
        step={0.01}
        value={scale.thresholds[i - 1] ?? min}
      />
      <span class="text-slate-400">–</span>
      <NumberInput
        aria-label="Step {i + 1} Max"
        disabled={i === scale.thresholds.length}
        {max}
        {min}
        onchange={(value) => onThresholdChange(i, value)}
        step={0.01}
        value={scale.thresholds[i] ?? max}
      />
    </div>
  {/each}
</div>
