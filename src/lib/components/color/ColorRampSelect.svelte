<script lang="ts">
  import { focus } from '#lib/actions/focus.svelte.ts';
  import { tooltip } from '#lib/attachments/tooltip.ts';
  import ColorRamp from '#lib/components/color/ColorRamp.svelte';
  import ReverseIcon from '#lib/components/icons/ReverseIcon.svelte';
  import FieldLabel from '#lib/components/shared/FieldLabel.svelte';
  import OpacityInput from '#lib/components/shared/OpacityInput.svelte';
  import Separator from '#lib/components/shared/Separator.svelte';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';
  import type {
    QuantitativeColorRamp,
    RampDirection
  } from '#lib/types/color.ts';
  import { getColorSchemeLabel } from '#lib/utils/color/label.ts';
  import { QUANTITATIVE_COLOR_RAMPS } from '#lib/utils/color/ramp.ts';

  interface Props {
    channel: 'fill' | 'heatmap';
    layerId: string;
    opacity: number;
    ramp: { id: QuantitativeColorRamp; direction: RampDirection };
  }

  let { channel, layerId, opacity = $bindable(), ramp }: Props = $props();

  let showOptions = $state(false);
  let offsetWidth = $state(0);

  function onToggleOptions(event: ToggleEvent) {
    showOptions = event.newState === 'open';
  }

  async function onClickRamp(id: QuantitativeColorRamp) {
    const diff: CartoKitDiff =
      channel === 'heatmap'
        ? { type: 'heatmap-ramp', layerId, payload: { ramp: id } }
        : { type: 'fill-color-ramp', layerId, payload: { ramp: id } };

    await applyDiff(diff);
  }

  async function onRampReverse() {
    const nextDirection: RampDirection =
      ramp.direction === 'Forward' ? 'Reverse' : 'Forward';

    const diff: CartoKitDiff =
      channel === 'heatmap'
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
      class="ramp flex-1"
      id="{channel}-ramp"
      aria-label="Ramp"
      popovertarget="{channel}-ramp-options"
      bind:offsetWidth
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
      aria-label="{channel} Opacity"
      {channel}
      {layerId}
      bind:opacity
    />
    <ul
      popover="auto"
      id="{channel}-ramp-options"
      ontoggle={onToggleOptions}
      class="ramp-menu -mx-2 max-h-44 flex-col overflow-auto rounded-md border border-slate-600 bg-slate-900 shadow-lg open:flex"
      style="width: calc({offsetWidth}px + 1rem);"
    >
      {#each QUANTITATIVE_COLOR_RAMPS as colramp (colramp)}
        <li>
          <button
            popovertarget="{channel}-ramp-options"
            popovertargetaction="hide"
            onclick={() => onClickRamp(colramp)}
            use:focus={() => showOptions && colramp === ramp.id}
            aria-label={getColorSchemeLabel(colramp)}
            class="w-full p-2 hover:bg-slate-700"
          >
            <ColorRamp ramp={colramp} direction={ramp.direction} />
          </button>
        </li>
      {/each}
    </ul>
  </div>
{/snippet}

{#if channel === 'fill'}
  <div class="flex flex-col gap-2">
    <FieldLabel fieldId="{channel}-ramp">Ramp</FieldLabel>
    {@render Ramp()}
  </div>
{:else}
  {@render Ramp()}
{/if}

<style lang="postcss">
  @reference 'tailwindcss';

  .ramp {
    anchor-name: --ramp;
  }

  .ramp-menu {
    @apply inset-auto my-2;

    position-anchor: --ramp;
    position-area: end center;
    position-try-fallbacks: flip-block;
  }
</style>
