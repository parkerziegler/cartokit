<script lang="ts">
  import NumberInput from '#lib/components/shared/NumberInput.svelte';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';
  import { catalog } from '#lib/state/catalog.svelte.ts';
  import type {
    ContinuousColorScale,
    QuantitativeColorScale
  } from '#lib/types/index.ts';
  import type { QuantitativeAttributeEntry } from '#lib/types/catalog.ts';
  import { materializeColorScheme } from '#lib/utils/color/scheme.ts';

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

<div data-testid="breaks-editor" class="flex flex-col gap-2 px-4 pb-4 text-xs">
  {#each [min, ...scale.thresholds] as threshold, i (threshold)}
    <div
      class="ck-field grid grid-cols-[1rem_minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 tabular-nums"
    >
      <span class="h-4 w-4 rounded-sm" style="background-color: {colors[i]};"
      ></span>
      <NumberInput
        {min}
        {max}
        aria-label="Step {i + 1} Min"
        value={scale.thresholds[i - 1] ?? min}
        step={0.01}
        disabled={i === 0}
        onchange={(value) => onThresholdChange(i - 1, value)}
      />
      <span class="text-slate-400">–</span>
      <NumberInput
        {min}
        {max}
        aria-label="Step {i + 1} Max"
        value={scale.thresholds[i] ?? max}
        step={0.01}
        disabled={i === scale.thresholds.length}
        onchange={(value) => onThresholdChange(i, value)}
      />
    </div>
  {/each}
</div>
