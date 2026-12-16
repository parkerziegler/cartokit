<script lang="ts">
  import { onMount } from 'svelte';

  import { tooltip } from '#lib/attachments/tooltip.ts';
  import TableIcon from '#lib/components/icons/TableIcon.svelte';
  import { layout } from '#lib/stores/layout.ts';
  import { registerKeybinding } from '#lib/utils/keybinding.ts';

  onMount(() => {
    const deregisterKeybinding = registerKeybinding('t', onViewDataClick);

    return deregisterKeybinding;
  });

  function onViewDataClick() {
    layout.update((layout) => {
      layout.dataVisible = !layout.dataVisible;

      return layout;
    });
  }
</script>

<button
  class={['transition-colors', { 'text-ck-light': $layout.dataVisible }]}
  {@attach tooltip({
    content: 'View Table',
    keybinding: 'T',
    placement: 'bottom'
  })}
  aria-label="View Table"
  onclick={onViewDataClick}
>
  <TableIcon />
</button>
