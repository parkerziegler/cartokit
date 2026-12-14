<script lang="ts">
  interface Props {
    'aria-label': string;
    color: string;
    id: string;
    onchange: (color: string) => void;
    oninput: (color: string) => void;
  }

  let {
    'aria-label': ariaLabel,
    color = $bindable(),
    id,
    onchange,
    oninput
  }: Props = $props();

  function onInput(event: Event & { currentTarget: HTMLInputElement }) {
    const color = event.currentTarget.value;

    oninput(color);
  }

  function onChange(event: Event & { currentTarget: HTMLInputElement }) {
    onchange(event.currentTarget.value);
  }
</script>

<input
  type="color"
  {id}
  aria-label={ariaLabel}
  class="h-4 w-4 cursor-pointer appearance-none rounded-sm"
  bind:value={color}
  oninput={onInput}
  onchange={onChange}
/>
