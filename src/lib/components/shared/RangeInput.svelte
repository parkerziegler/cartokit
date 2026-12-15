<script lang="ts">
  interface Props {
    'aria-label'?: string;
    max: number;
    min: number;
    onchange: (value: number) => void;
    step?: number;
    value: number;
  }

  let {
    'aria-label': ariaLabel,
    max,
    min,
    onchange,
    step = 1,
    value
  }: Props = $props();

  function onChange(event: Event & { currentTarget: HTMLInputElement }) {
    const input = parseFloat(event.currentTarget.value);

    onchange(input);
  }
</script>

<input
  class="flex-1"
  aria-label={ariaLabel}
  {max}
  {min}
  onchange={onChange}
  {step}
  type="range"
  bind:value
/>

<style lang="postcss">
  @reference 'tailwindcss';

  input[type='range'] {
    @apply cursor-pointer appearance-none bg-transparent;
  }

  /*
   * Keep the WebKit and Firefox rules separate. WebKit and Blink discard an
   * entire rule if its selector list contains an unrecognized pseudo-element.
   */

  /* Safari and Chrome */
  input[type='range']::-webkit-slider-runnable-track {
    @apply box-content h-1 rounded bg-slate-600;
  }

  input[type='range']:hover::-webkit-slider-runnable-track,
  input[type='range']:focus-within::-webkit-slider-runnable-track {
    @apply border border-slate-500;
  }

  input[type='range']::-webkit-slider-thumb {
    /* Unlike Firefox, WebKit doesn't center the thumb: (track - thumb) / 2. */
    @apply -mt-0.75 box-border size-2.5 appearance-none rounded border-0 bg-white;
  }

  /* Firefox */
  input[type='range']::-moz-range-track {
    @apply box-content h-1 rounded bg-slate-600;
  }

  input[type='range']:hover::-moz-range-track,
  input[type='range']:focus-within::-moz-range-track {
    @apply border border-slate-500;
  }

  input[type='range']::-moz-range-thumb {
    @apply box-border size-2.5 appearance-none rounded border-0 bg-white;
  }
</style>
