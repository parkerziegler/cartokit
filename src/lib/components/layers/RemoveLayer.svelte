<script lang="ts">
  import { isolateEvents } from '#lib/attachments/isolate-events.ts';
  import { tooltip } from '#lib/attachments/tooltip.ts';
  import MinusIcon from '#lib/components/icons/MinusIcon.svelte';
  import Button from '#lib/components/shared/Button.svelte';
  import Dialog from '#lib/components/shared/Dialog.svelte';
  import {
    applyDiff,
    type CartoKitDiff,
    type RemoveLayerStrategy
  } from '#lib/core/diff/index.ts';
  import { contextMenu } from '#lib/state/context-menu.svelte.ts';
  import { ir } from '#lib/stores/ir.ts';
  import type { CartoKitLayer } from '#lib/types/index.ts';
  import { conjugate, pluralize } from '#lib/utils/formatters/shared.ts';
  import { getTransitiveLayerDescendants } from '#lib/utils/ir.ts';

  interface Props {
    layer: CartoKitLayer;
  }

  let { layer }: Props = $props();

  let anchorName = $derived(`--remove-layer-${layer.id}`);
  let descendants = $derived(getTransitiveLayerDescendants($ir, layer.id));

  let confirmRemoval = $state(false);

  async function onClick() {
    if (descendants.size > 0) {
      confirmRemoval = true;
    } else {
      await removeLayer(layer.id, 'hard');
    }
  }

  async function onClickKeepData() {
    await removeLayer(layer.id, 'soft');
  }

  async function onClickRemoveDependantLayers() {
    return Promise.all(
      Array.from(descendants)
        .concat(layer.id)
        .map((layerId) => removeLayer(layerId, 'hard'))
    );
  }

  async function removeLayer(layerId: string, strategy: RemoveLayerStrategy) {
    const diff: CartoKitDiff = {
      type: 'remove-layer',
      layerId,
      payload: {
        sourceLayerType: layer.type,
        strategy
      }
    };

    await applyDiff(diff);

    // If the layer was the context menu layer, reset the state.
    if (layerId === contextMenu.layerId) {
      contextMenu.layerId = '';
    }
  }

  function showPopover(element: HTMLElement) {
    element.showPopover();
  }
</script>

<button
  style="anchor-name: {anchorName};"
  class="flex h-7 w-7 items-center justify-center rounded-sm hover:bg-slate-500 focus:bg-slate-500"
  {@attach tooltip({
    content: 'Remove Layer'
  })}
  aria-label="Remove Layer"
  data-testid="remove-layer-button"
  onclick={onClick}
>
  <MinusIcon />
</button>
{#if confirmRemoval}
  <!-- Isolate clicks to prevent them from selecting the parent layer entry. -->
  <div
    style="position-anchor: {anchorName};"
    class="confirm-removal overflow-visible bg-transparent"
    {@attach isolateEvents(['click'])}
    {@attach showPopover}
    popover="manual"
  >
    <Dialog
      class="static w-80 shadow-lg"
      testId="confirm-remove-layer-dialog"
      bind:showDialog={confirmRemoval}
    >
      {#snippet header()}
        <p class="font-sans text-sm font-medium tracking-wider">
          Remove this layer?
        </p>
      {/snippet}
      <div class="flex flex-col gap-3 px-4 pb-4">
        <p class="text-xs text-slate-400">
          {descendants.size}
          {pluralize('layer', descendants.size)}
          {conjugate('depend', descendants.size)} on this layer's data. Remove {descendants.size ===
          1
            ? 'it'
            : 'them'} too, or keep the data as needed?
        </p>
        <div class="flex justify-end gap-1 whitespace-nowrap">
          <Button onclick={onClickKeepData} variant="tiny">Keep data</Button>
          <Button
            class="border-oxide-red! bg-red-700 text-white"
            onclick={onClickRemoveDependantLayers}
            variant="tiny">Remove {descendants.size + 1} layers</Button
          >
        </div>
      </div>
    </Dialog>
  </div>
{/if}

<style lang="postcss">
  @reference 'tailwindcss';

  .confirm-removal {
    @apply inset-auto ml-5;

    position-area: span-end end;
    position-try-fallbacks: flip-block;
  }
</style>
