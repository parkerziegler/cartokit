<script lang="ts">
  import * as z from 'zod';

  import { decimalToPercent, percentToDecimal } from '#lib/utils/number.ts';

  interface Props {
    'aria-label': string;
    id: string;
    opacity: number;
    onchange: (opacity: number) => void;
  }

  let {
    'aria-label': ariaLabel,
    id,
    opacity = $bindable(),
    onchange
  }: Props = $props();

  const STEPS: Record<string, number> = { ArrowUp: 1, ArrowDown: -1 };

  // A whole or decimal number.
  const Percent = z.coerce.number().min(0).max(100);

  let percent = $derived(decimalToPercent(opacity));

  function onChange(event: Event & { currentTarget: HTMLInputElement }) {
    const input = event.currentTarget;
    const result = Percent.safeParse(input.value);

    if (result.success) {
      opacity = percentToDecimal(result.data);
      onchange(opacity);
    }

    input.value = `${percent}`;
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = STEPS[event.key];

    if (step) {
      // Stop the caret jumping to the start or end of the field.
      event.preventDefault();
      const result = Percent.safeParse(percent + step);

      if (result.success) {
        opacity = percentToDecimal(result.data);
        onchange(opacity);
      }
    }
  }
</script>

<div class="flex gap-1">
  <input
    class="field-sizing-content max-w-8 min-w-4 text-right"
    {id}
    aria-label={ariaLabel}
    onchange={onChange}
    onkeydown={onKeyDown}
    value={percent}
  />
  <span class="text-slate-400">%</span>
</div>
