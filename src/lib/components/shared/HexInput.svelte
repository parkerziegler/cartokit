<script lang="ts">
  import * as z from 'zod';

  interface Props {
    'aria-label': string;
    color: string;
    id: string;
    onchange: (color: string) => void;
  }

  let { 'aria-label': ariaLabel, color, id, onchange }: Props = $props();

  // Three or six hex digits, with or without a leading #.
  const HexColor = z.string().regex(/^#?(?:[0-9a-f]{3}){1,2}$/i);

  // Color inputs only accept #rrggbb, so expand shorthand like #f00.
  function toColor(value: string) {
    const digits = value.replace('#', '');

    return `#${digits.length === 3 ? digits.replace(/./g, '$&$&') : digits}`;
  }

  function onChange(event: Event & { currentTarget: HTMLInputElement }) {
    const input = event.currentTarget;

    if (!z.validate(HexColor, input.value)) {
      // Restore the last valid color.
      input.value = color;
      return;
    }

    // Show the normalized color.
    input.value = toColor(input.value);
    onchange(input.value);
  }
</script>

<input
  {id}
  class="mr-auto field-sizing-content max-w-16 min-w-8"
  aria-label={ariaLabel}
  onchange={onChange}
  value={color}
/>
