<script lang="ts">
  import * as z from 'zod';

  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';
  import {
    decimalToPercent,
    percentToDecimal,
    increment
  } from '#lib/utils/number.ts';

  interface Props {
    'aria-label': string;
    channel: 'fill' | 'heatmap' | 'stroke';
    id: string;
    layerId: string;
    opacity: number;
  }

  let {
    'aria-label': ariaLabel,
    channel,
    id,
    layerId,
    opacity
  }: Props = $props();

  let percent = $derived(decimalToPercent(opacity));

  const STEPS: Record<string, number> = { ArrowUp: 1, ArrowDown: -1 };
  const Percent = z.coerce.number().min(0).max(100);

  async function applyOpacityChange(opacity: number) {
    const diff: CartoKitDiff = {
      type: `${channel}-opacity`,
      layerId,
      payload: { opacity }
    };

    await applyDiff(diff);
  }

  async function onChange(event: Event & { currentTarget: HTMLInputElement }) {
    const input = event.currentTarget;
    const result = Percent.safeParse(input.value);

    if (result.success) {
      opacity = percentToDecimal(result.data);
      await applyOpacityChange(opacity);
    }

    input.value = `${percent}`;
  }

  async function onKeyDown(event: KeyboardEvent) {
    const step = STEPS[event.key];

    if (step) {
      // Stop the caret jumping to the start or end of the field.
      event.preventDefault();
      console.log('Increment: ', increment(percent, step));
      const result = Percent.safeParse(increment(percent, step));

      if (result.success) {
        console.log('Result: ', result.data);
        opacity = percentToDecimal(result.data);
        await applyOpacityChange(opacity);
      }
    }
  }
</script>

<div class="flex gap-1">
  <input
    {id}
    class="field-sizing-content max-w-8 min-w-4 text-right"
    aria-label={ariaLabel}
    onchange={onChange}
    onkeydown={onKeyDown}
    value={percent}
  />
  <span class="text-slate-400">%</span>
</div>
