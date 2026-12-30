<!-- Core implementation adapted from: https://svelte.dev/playground/modal -->
<script lang="ts">
  import type { Snippet } from 'svelte';

  import CloseIcon from '#lib/components/icons/CloseIcon.svelte';

  interface Props {
    showModal?: boolean;
    class?: string;
    testId?: string;
    header?: Snippet;
    children: Snippet;
  }

  let {
    showModal = $bindable(false),
    class: className,
    testId = '',
    header,
    children
  }: Props = $props();
  let dialog: HTMLDialogElement;
  let offsetHeight = $state(0);
  let offsetWidth = $state(0);

  $effect(() => {
    if (dialog && showModal) {
      dialog.showModal();
    } else if (dialog && !showModal) {
      dialog.close();
    }
  });
</script>

<dialog
  bind:this={dialog}
  style:height={offsetHeight ? `${offsetHeight}px` : undefined}
  style:width={offsetWidth ? `${offsetWidth}px` : undefined}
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
  onclose={() => (showModal = false)}
  onkeydown={(e) => {
    if (e.key === 'Escape') {
      dialog.close();
    }
  }}
>
  <div
    class="flex max-h-[inherit] w-fit flex-col"
    bind:offsetHeight
    bind:offsetWidth
  >
    <div class="flex shrink-0 items-center justify-between p-4">
      {@render header?.()}
      <button aria-label="Close" onclick={() => dialog.close()}>
        <CloseIcon />
      </button>
    </div>
    {@render children()}
  </div>
</dialog>

<style>
  dialog {
    max-height: calc(100vh - 4em);

    @media (prefers-reduced-motion: no-preference) {
      transition-property: height, width;
      transition-duration: 0.3s;
      transition-timing-function: cubic-bezier(0.33, 1, 0.68, 1);
    }
  }

  dialog::backdrop {
    background: rgba(0, 0, 0, 0.3);
  }

  dialog[open] {
    animation: zoom 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  @keyframes zoom {
    from {
      transform: scale(0.95);
    }
    to {
      transform: scale(1);
    }
  }

  dialog[open]::backdrop {
    animation: fade 0.2s ease-out;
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
