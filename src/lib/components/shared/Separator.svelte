<script lang="ts">
  import type { ClassValue } from 'svelte/elements';

  interface Props {
    class?: ClassValue;
  }

  let { class: className = '' }: Props = $props();
</script>

<div
  class={['w-px self-stretch bg-slate-600', className]}
  role="separator"
></div>
