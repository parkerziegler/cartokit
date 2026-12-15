<script lang="ts">
  import { slide } from 'svelte/transition';

  import { tooltip } from '#lib/attachments/tooltip.ts';
  import MoreIcon from '#lib/components/icons/MoreIcon.svelte';
  import StepsEditor from '#lib/components/scale/StepsEditor.svelte';
  import Dialog from '#lib/components/shared/Dialog.svelte';
  import Portal from '#lib/components/shared/Portal.svelte';
  import Select from '#lib/components/shared/Select.svelte';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';
  import { ir } from '#lib/stores/ir.ts';
  import { layout } from '#lib/stores/layout.ts';
  import type { QuantitativeColorScale } from '#lib/types/index.ts';
  import { SOURCE_TYPES_TO_CLASSIFICATION_METHODS } from '#lib/utils/classification.ts';

  interface Props {
    layerId: string;
    attribute: string;
    scale: QuantitativeColorScale;
  }

  let { layerId, attribute, scale }: Props = $props();

  let displayBreaksEditor = $state(false);

  let options = $derived(
    SOURCE_TYPES_TO_CLASSIFICATION_METHODS.get(
      $ir.layers[layerId].source.type
    )!.map((option) => ({
      value: option,
      label: option
    }))
  );

  function showBreaksEditor() {
    displayBreaksEditor = true;
  }

  function hideBreaksEditor() {
    displayBreaksEditor = false;
  }

  async function onClassificationMethodChange(
    event: Event & { currentTarget: EventTarget & HTMLSelectElement }
  ) {
    if (event.currentTarget.value === 'Manual') {
      showBreaksEditor();
    } else {
      hideBreaksEditor();
    }

    const diff: CartoKitDiff = {
      type: 'fill-classification-method',
      layerId,
      payload: {
        method: event.currentTarget.value as QuantitativeColorScale['type']
      }
    };

    await applyDiff(diff);
  }
</script>

{#snippet adjustBreaks()}
  <button
    {@attach tooltip({ content: 'Adjust Breaks' })}
    aria-label="Adjust Breaks"
    onclick={showBreaksEditor}
    transition:slide|global={{ axis: 'x' }}
  >
    <MoreIcon />
  </button>
{/snippet}

<Select
  id="fill-classification-method-select"
  action={scale.type === 'Manual' ? adjustBreaks : undefined}
  onchange={onClassificationMethodChange}
  {options}
  selected={scale.type}
  title="Method"
/>
{#if scale.type === 'Manual'}
  <Portal
    class={[
      'ease-cubic-out fixed top-80 right-148 transition-transform duration-400',
      {
        '-translate-x-(--source-width)': $layout.sourceVisible
      }
    ]}
  >
    <Dialog class="w-70" bind:showDialog={displayBreaksEditor}>
      {#snippet header()}
        <p class="font-sans text-sm font-medium tracking-wider">Set steps</p>
      {/snippet}
      <StepsEditor {attribute} {layerId} {scale} />
    </Dialog>
  </Portal>
{/if}
