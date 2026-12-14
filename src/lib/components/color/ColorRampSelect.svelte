<script lang="ts">
  import { focus } from '#lib/actions/focus.svelte.ts';
  import { onClickOutside } from '#lib/attachments/on-click-outside.ts';
  import { tooltip } from '#lib/attachments/tooltip.ts';
  import ColorRamp from '#lib/components/color/ColorRamp.svelte';
  import ReverseIcon from '#lib/components/icons/ReverseIcon.svelte';
  import FieldLabel from '#lib/components/shared/FieldLabel.svelte';
  import Portal from '#lib/components/shared/Portal.svelte';
  import Separator from '#lib/components/shared/Separator.svelte';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';
  import type {
    QuantitativeColorRamp,
    RampDirection
  } from '#lib/types/color.ts';
  import { getColorSchemeLabel } from '#lib/utils/color/label.ts';
  import { QUANTITATIVE_COLOR_RAMPS } from '#lib/utils/color/ramp.ts';
  import OpacityInput from '../shared/OpacityInput.svelte';

  interface Props {
    channel: 'heatmap-color' | 'fill-color';
    layerId: string;
    onOpacityChange: (opacity: number) => void;
    opacity: number;
    ramp: { id: QuantitativeColorRamp; direction: RampDirection };
  }

  let {
    channel,
    layerId,
    onOpacityChange,
    opacity = $bindable(),
    ramp
  }: Props = $props();

  const target = document.getElementById('map') ?? document.body;
  let trigger: HTMLButtonElement;

  let offsetHeight = $state(0);
  let offsetWidth = $state(0);
  let x = $state(0);
  let y = $state(0);
  let showOptions = $state(false);

  function onClickCurrentRamp() {
    showOptions = !showOptions;
    ({ x, y } = trigger.getBoundingClientRect());
  }

  function onClickOutsideCurrentRamp() {
    showOptions = false;
  }

  async function onClickRamp(id: QuantitativeColorRamp) {
    showOptions = false;

    const diff: CartoKitDiff =
      channel === 'heatmap-color'
        ? { type: 'heatmap-ramp', layerId, payload: { ramp: id } }
        : { type: 'fill-color-ramp', layerId, payload: { ramp: id } };

    await applyDiff(diff);
  }

  async function onRampReverse() {
    const nextDirection: RampDirection =
      ramp.direction === 'Forward' ? 'Reverse' : 'Forward';

    const diff: CartoKitDiff =
      channel === 'heatmap-color'
        ? {
            type: 'heatmap-ramp-direction',
            layerId,
            payload: { direction: nextDirection }
          }
        : {
            type: 'fill-color-ramp-direction',
            layerId,
            payload: { direction: nextDirection }
          };

    await applyDiff(diff);
  }
</script>

{#snippet Ramp()}
  <div class="ck-field flex gap-2">
    <button
      {@attach onClickOutside({ callback: onClickOutsideCurrentRamp })}
      class="flex-1"
      id="{channel}-ramp"
      aria-label="Ramp"
      bind:offsetHeight
      bind:offsetWidth
      onclick={onClickCurrentRamp}
      bind:this={trigger}
    >
      <ColorRamp ramp={ramp.id} direction={ramp.direction} />
    </button>
    <button
      onclick={onRampReverse}
      data-testid="{channel}-ramp-reverse-button"
      aria-label="Reverse Ramp"
      {@attach tooltip({ content: 'Reverse Ramp' })}><ReverseIcon /></button
    >
    <Separator class="-my-1.5" />
    <OpacityInput
      id="{channel}-opacity"
      aria-label="Fill Opacity"
      onchange={onOpacityChange}
      bind:opacity
    />
    {#if showOptions}
      <Portal
        {target}
        class="absolute z-10"
        style="top: {offsetHeight + y + 4}px; left: {x -
          8}px; width: {offsetWidth + 16}px;"
      >
        <ul
          class="flex max-h-44 flex-col overflow-auto rounded-md border border-slate-600 bg-slate-900 shadow-lg"
        >
          {#each QUANTITATIVE_COLOR_RAMPS as colramp (colramp)}
            <li>
              <button
                onclick={() => onClickRamp(colramp)}
                use:focus={() => colramp === ramp.id}
                aria-label={getColorSchemeLabel(colramp)}
                class="w-full p-2 hover:bg-slate-700"
              >
                <ColorRamp ramp={colramp} direction={ramp.direction} />
              </button>
            </li>
          {/each}
        </ul>
      </Portal>
    {/if}
  </div>
{/snippet}

{#if channel === 'fill-color'}
  <div class="flex flex-col gap-2">
    <FieldLabel fieldId="{channel}-ramp">Ramp</FieldLabel>
    {@render Ramp()}
  </div>
{:else}
  {@render Ramp()}
{/if}
