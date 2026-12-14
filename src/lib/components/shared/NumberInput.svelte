<script lang="ts">
  import { increment } from '#lib/utils/number.ts';
  import { validateRange } from '#lib/utils/validators/range.ts';

  interface Props {
    'aria-label'?: string;
    class?: string;
    disabled?: boolean;
    id?: string;
    min?: number;
    max?: number;
    onchange: (value: number) => void;
    step?: number;
    size?: number;
    value: number;
  }

  let {
    'aria-label': ariaLabel,
    class: className = '',
    disabled = false,
    id,
    min = -Infinity,
    max = Infinity,
    onchange,
    step = 1,
    size,
    value
  }: Props = $props();

  function onChange(
    event: Event & { currentTarget: EventTarget & HTMLInputElement }
  ) {
    const input = parseFloat(event.currentTarget.value);
    value = validateRange(input, min, max);

    onchange(value);
  }

  function onKeyDown(
    event: KeyboardEvent & { currentTarget: EventTarget & HTMLInputElement }
  ) {
    if (event.key === 'ArrowUp') {
      const input = parseFloat(event.currentTarget.value);
      value = validateRange(increment(input, step), min, max);

      onchange(value);
    } else if (event.key === 'ArrowDown') {
      const input = parseFloat(event.currentTarget.value);
      value = validateRange(increment(input, -step), min, max);

      onchange(value);
    }
  }
</script>

<input
  type="text"
  inputmode="numeric"
  pattern="[0-9]*"
  bind:value
  {id}
  {disabled}
  aria-label={ariaLabel}
  onkeydown={onKeyDown}
  onchange={onChange}
  class={[
    'field-sizing-content min-w-2 truncate text-right disabled:text-slate-400',
    className
  ]}
  {size}
/>
