<script lang="ts">
  import type { ClassValue } from 'svelte/elements';

  import { isolateEvents } from '#lib/attachments/isolate-events.ts';

  interface Props {
    class?: ClassValue;
    distance: number;
    onchange?: (distance: number) => Promise<void>;
    oninput: (distance: number) => void;
    style?: string;
  }

  let {
    class: className,
    distance,
    onchange,
    oninput,
    style = ''
  }: Props = $props();

  const fieldId = 'buffer-distance-input';

  function onChange(
    event: Event & { currentTarget: EventTarget & HTMLInputElement }
  ) {
    const value = parseFloat(event.currentTarget.value);
    if (!Number.isFinite(value)) {
      return;
    }

    onchange?.(value);
  }

  function onInput(
    event: Event & { currentTarget: EventTarget & HTMLInputElement }
  ) {
    const value = parseFloat(event.currentTarget.value);
    if (!Number.isFinite(value)) {
      return;
    }

    oninput(value);
  }
</script>

<div
  class={[
    'flex items-center justify-between px-2 py-1 text-xs text-white',
    className
  ]}
  {style}
>
  <label class="whitespace-nowrap text-slate-400" for={fieldId}
    >Distance (m)</label
  >
  <input
    {@attach isolateEvents<HTMLInputElement>([
      'click',
      'contextmenu',
      'dblclick',
      'keydown',
      'mousedown',
      'pointerdown',
      'touchstart'
    ])}
    id={fieldId}
    step={1000}
    type="number"
    value={distance}
    onchange={onChange}
    oninput={onInput}
    maxlength="8"
    class="field-sizing-content min-w-8 border border-transparent bg-inherit p-1 text-right hover:border-slate-600 focus:border-slate-600"
  />
</div>
