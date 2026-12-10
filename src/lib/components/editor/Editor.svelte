<script lang="ts">
  import { tooltip } from '#lib/attachments/tooltip.ts';
  import CompilerOptions from '#lib/components/editor/CompilerOptions.svelte';
  import Program from '#lib/components/editor/Program.svelte';
  import CheckIcon from '#lib/components/icons/CheckIcon.svelte';
  import ClipboardIcon from '#lib/components/icons/ClipboardIcon.svelte';
  import ViteIcon from '#lib/components/icons/ViteIcon.svelte';
  import TabItem from '#lib/components/shared/TabItem.svelte';
  import Tabs from '#lib/components/shared/Tabs.svelte';
  import { db } from '#lib/state/db.svelte.ts';
  import { map } from '#lib/state/map.svelte.ts';
  import { ir } from '#lib/stores/ir.ts';
  import { layout } from '#lib/stores/layout.ts';
  import { program } from '#lib/stores/program.ts';
  import { downloadBlob } from '#lib/utils/download.ts';
  import { registerKeybinding } from '#lib/utils/keybinding.ts';

  const PROJECT_NAME = 'cartokit-project';

  const MIN_FRACTION = 0;
  const MAX_FRACTION = 1;
  const DEFAULT_FRACTION = 1 / 3;
  const KEYBOARD_STEP = 0.01;
  const KEYBOARD_STEP_LARGE = 0.1;

  let innerWidth = $state(0);
  let copied = $state(false);
  let copyTimeoutId = $state<number | null>(null);
  let activeFile = $state('');
  let resizing = $state(false);

  // The editor's width as a fraction of the viewport, so the panel scales
  // proportionally when the window is resized.
  let fraction = $state(DEFAULT_FRACTION);

  $effect(() => {
    document.documentElement.style.setProperty(
      '--source-width',
      `${fraction * 100}vw`
    );
  });

  $effect(() => {
    const deregisterS = registerKeybinding('s', toggleSourceVisibility);

    let deregisterP = () => {};
    let deregisterV = () => {};

    if ($layout.sourceVisible) {
      deregisterP = registerKeybinding('p', onCopyClick);
      deregisterV = registerKeybinding('v', onExportClick);
    }

    return () => {
      deregisterP();
      deregisterS();
      deregisterV();
    };
  });

  function toggleSourceVisibility() {
    layout.update((layout) => {
      layout.sourceVisible = !layout.sourceVisible;

      return layout;
    });
  }

  async function onExportClick() {
    // Lazy-load the zip module so fflate stays out of the main bundle.
    const { zipProject } = await import('#lib/utils/zip.ts');

    downloadBlob(
      await zipProject({
        ir: $ir,
        files: $program,
        rootDir: PROJECT_NAME,
        dbState: db.value!
      }),
      `${PROJECT_NAME}.zip`
    );
  }

  async function onCopyClick() {
    if (copyTimeoutId) {
      window.clearTimeout(copyTimeoutId);
    }

    const programText =
      $program.find((file) => file.path.endsWith(activeFile))?.text ?? '';
    await navigator.clipboard.writeText(programText);
    copied = true;

    copyTimeoutId = window.setTimeout(() => {
      copied = false;
    }, 2000);
  }

  function resize(next: number) {
    fraction = Math.max(MIN_FRACTION, Math.min(next, MAX_FRACTION));
  }

  function onPointerDown(e: PointerEvent & { currentTarget: HTMLDivElement }) {
    // Only start resizing with the primary pointer button.
    if (e.button !== 0) return;

    resizing = true;
    document.documentElement.dataset.resizing = '';

    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: PointerEvent & { currentTarget: HTMLDivElement }) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;

    resize((innerWidth - e.clientX) / innerWidth);
  }

  function onLostPointerCapture() {
    resizing = false;
    delete document.documentElement.dataset.resizing;
  }

  // Keyboard interaction follows the ARIA APG Window Splitter pattern.
  // https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/
  function onKeyDown(e: KeyboardEvent) {
    const step = e.shiftKey ? KEYBOARD_STEP_LARGE : KEYBOARD_STEP;

    switch (e.key) {
      case 'ArrowLeft':
        resize(fraction + step);
        break;
      case 'ArrowRight':
        resize(fraction - step);
        break;
      case 'Home':
        resize(MIN_FRACTION);
        break;
      case 'End':
        resize(MAX_FRACTION);
        break;
      default:
        return;
    }

    e.preventDefault();
  }
</script>

<svelte:window bind:innerWidth />
<div
  id="source-viewer"
  class={[
    'ease-cubic-out absolute top-0 right-0 bottom-0 flex w-(--source-width) bg-slate-900 transition-[translate,box-shadow] duration-400',
    $layout.sourceVisible ? 'shadow-lg' : 'translate-x-full'
  ]}
>
  <button
    class={[
      'ease-cubic-out absolute right-full bottom-12 z-10 mr-4 flex items-baseline gap-2 rounded bg-slate-900 px-3 py-2 text-sm tracking-wider whitespace-nowrap text-white shadow-lg transition-transform duration-400 disabled:cursor-not-allowed',
      {
        '-translate-y-72': $layout.dataVisible
      }
    ]}
    onclick={toggleSourceVisibility}
    disabled={!map.value}
    data-testid="source-toggle"
  >
    {$layout.sourceVisible ? 'Hide Source' : 'View Source'}
    <span class="text-slate-400">S</span>
  </button>
  <!-- A focusable separator is an interactive widget per WAI-ARIA, but Svelte's
  a11y checks treat every separator as non-interactive. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
  <div
    class={[
      'drag-handle hover:bg-ck focus-visible:bg-ck flex h-full w-1.25 shrink-0 flex-col items-center justify-center border-l border-transparent bg-slate-700 transition-colors',
      {
        'cursor-grabbing': resizing
      }
    ]}
    onpointerdown={onPointerDown}
    onpointermove={onPointerMove}
    onlostpointercapture={onLostPointerCapture}
    onkeydown={onKeyDown}
    ondblclick={() => resize(DEFAULT_FRACTION)}
    role="separator"
    tabindex="0"
    aria-label="Resize source viewer"
    aria-controls="source-viewer"
    aria-orientation="vertical"
    aria-valuemin={MIN_FRACTION * 100}
    aria-valuemax={MAX_FRACTION * 100}
    aria-valuenow={Math.round(fraction * 100)}
    inert={!$layout.sourceVisible}
  >
    <svg width="5" height="20" viewBox="0 0 5 20" aria-hidden="true">
      <circle cx="2" cy="5" r="1" class="fill-slate-400"></circle>
      <circle cx="2" cy="10" r="1" class="fill-slate-400"></circle>
      <circle cx="2" cy="15" r="1" class="fill-slate-400"></circle>
    </svg>
  </div>
  <div
    class="flex flex-1 flex-col overflow-hidden"
    inert={!$layout.sourceVisible}
  >
    <Tabs
      bind:activeTab={activeFile}
      bodyClass="flex flex-1 overflow-hidden p-0!"
      containerClass="flex-1 overflow-auto border-t border-slate-600"
      tablistContainerClass="border-r border-slate-600 py-1"
      tablistClass="ml-1 flex gap-1 overflow-x-auto file-list"
    >
      {#snippet tablistAction()}
        <div class="flex shrink-0 px-0.5">
          <button
            class="size-7 p-1"
            onclick={onExportClick}
            aria-label="Export to Vite"
            {@attach tooltip({
              content: 'Export to Vite',
              keybinding: 'V',
              placement: 'bottom'
            })}
          >
            <ViteIcon />
          </button>
          <button
            class="size-7 p-1 text-white"
            onclick={() => onCopyClick()}
            aria-label="Copy Current File"
            {@attach tooltip({
              content: 'Copy Current File',
              keybinding: 'P',
              placement: 'bottom'
            })}
          >
            {#if copied}
              <CheckIcon />
            {:else}
              <ClipboardIcon />
            {/if}
          </button>
        </div>
      {/snippet}
      {#each $program as file, i (i)}
        <TabItem
          title={file.path}
          defaultOpen={i === 0}
          class={(open) => [
            'rounded-xs px-2 py-1 text-xs transition-all',
            open
              ? 'bg-slate-700 font-semibold text-white'
              : 'bg-slate-800 font-light text-slate-400'
          ]}
        >
          <Program doc={file.text} language={file.language} />
        </TabItem>
      {/each}
    </Tabs>
    <CompilerOptions />
  </div>
</div>

<style lang="postcss">
  @reference 'tailwindcss';

  .drag-handle {
    @apply cursor-col-resize;

    touch-action: pan-y;
    -webkit-user-select: none;
    user-select: none;
  }

  @property --fade-start {
    syntax: '<length>';
    inherits: false;
    initial-value: 0px;
  }

  @property --fade-end {
    syntax: '<length>';
    inherits: false;
    initial-value: 0px;
  }

  @keyframes fade-start {
    to {
      --fade-start: 2rem;
    }
  }

  @keyframes fade-end {
    from {
      --fade-end: 2rem;
    }
  }

  :global(.file-list) {
    mask-image: linear-gradient(
      to right,
      transparent,
      black var(--fade-start),
      black calc(100% - var(--fade-end)),
      transparent
    );
    animation:
      fade-start linear both,
      fade-end linear both;
    animation-timeline: scroll(self inline);
    /* Each fade ramps over the first/last 2rem of scrolling. */
    animation-range:
      0 2rem,
      calc(100% - 2rem) 100%;
  }
</style>
