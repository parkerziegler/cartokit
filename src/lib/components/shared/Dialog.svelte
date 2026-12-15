<script lang="ts">
  import type { Snippet } from 'svelte';

  import CloseIcon from '#lib/components/icons/CloseIcon.svelte';

  interface Props {
    class?: string;
    showDialog?: boolean;
    header?: Snippet;
    testId?: string;
    children: Snippet;
  }

  let {
    class: className,
    showDialog = $bindable(false),
    header,
    testId = '',
    children
  }: Props = $props();
  let dialog: HTMLDialogElement;

  $effect(() => {
    if (dialog && showDialog) {
      dialog.show();
    } else if (dialog && !showDialog) {
      dialog.close();
    }
  });
</script>

<dialog
  bind:this={dialog}
  class={[
    'overflow-hidden rounded-sm bg-slate-900 font-sans text-white',
    className
  ]}
  data-testid={testId}
  onclick={(e) => {
    if (e.target === dialog) {
      dialog.close();
    }
  }}
  onclose={() => (showDialog = false)}
  onkeydown={(e) => {
    if (e.key === 'Escape') {
      dialog.close();
    }
  }}
>
  <div class="flex items-center justify-between px-4 py-2">
    {@render header?.()}
    <button aria-label="Close" onclick={() => dialog?.close()}>
      <CloseIcon />
    </button>
  </div>
  {@render children()}
</dialog>

<style>
  dialog[open] {
    animation:
      slide 0.3s cubic-bezier(0.34, 1.56, 0.64, 1),
      fade 0.15s ease-out;
  }

  @keyframes slide {
    from {
      transform: translateX(10px);
    }
    to {
      transform: translateX(0);
    }
  }

  @keyframes fade {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
</style>
