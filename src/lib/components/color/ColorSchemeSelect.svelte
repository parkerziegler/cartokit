<script lang="ts">
  import { tooltip } from '#lib/attachments/tooltip.ts';
  import { focus } from '#lib/attachments/focus.ts';
  import ColorPalette from '#lib/components/color/ColorPalette.svelte';
  import ReverseIcon from '#lib/components/icons/ReverseIcon.svelte';
  import FieldLabel from '#lib/components/shared/FieldLabel.svelte';
  import OpacityInput from '#lib/components/shared/OpacityInput.svelte';
  import Separator from '#lib/components/shared/Separator.svelte';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';
  import type {
    CategoricalColorScale,
    ContinuousColorScale,
    QuantitativeColorScale
  } from '#lib/types/index.ts';
  import {
    type CategoricalColorScheme,
    type QuantitativeColorScheme,
    type SchemeDirection
  } from '#lib/types/color.ts';
  import { getColorSchemeLabel } from '#lib/utils/color/label.ts';
  import {
    CATEGORICAL_COLOR_SCHEMES,
    QUANTITATIVE_COLOR_SCHEMES
  } from '#lib/utils/color/scheme.ts';

  interface Props {
    layerId: string;
    opacity: number;
    scale:
      | Exclude<QuantitativeColorScale, ContinuousColorScale>
      | CategoricalColorScale;
  }

  let { layerId, opacity = $bindable(), scale }: Props = $props();

  let showOptions = $state(false);
  let offsetWidth = $state(0);

  let schemes = $derived(
    scale.type === 'Categorical'
      ? CATEGORICAL_COLOR_SCHEMES
      : QUANTITATIVE_COLOR_SCHEMES
  );

  async function onClickScheme(
    scheme: CategoricalColorScheme | QuantitativeColorScheme
  ) {
    const diff: CartoKitDiff = {
      type: 'fill-color-scheme',
      layerId,
      payload: {
        scheme
      }
    };

    await applyDiff(diff);
  }

  async function onSchemeReverse() {
    const currentDirection = scale.scheme.direction;
    const nextDirection: SchemeDirection =
      currentDirection === 'Forward' ? 'Reverse' : 'Forward';

    const diff: CartoKitDiff = {
      type: 'fill-color-scheme-direction',
      layerId,
      payload: {
        direction: nextDirection
      }
    };

    await applyDiff(diff);
  }

  function onToggleOptions(event: ToggleEvent) {
    showOptions = event.newState === 'open';
  }
</script>

<div class="flex flex-col gap-2">
  <FieldLabel fieldId="color-scheme">Scheme</FieldLabel>
  <div class="ck-field flex gap-2">
    <button
      class="palette flex-1"
      id="color-scheme"
      popovertarget="color-scheme-options"
      bind:offsetWidth
    >
      <ColorPalette
        count={scale.type === 'Categorical' ? undefined : scale.steps}
        direction={scale.scheme.direction}
        scheme={scale.scheme.id}
      />
    </button>
    <button
      {@attach tooltip({ content: 'Reverse Scheme' })}
      aria-label="Reverse Scheme"
      data-testid="color-scheme-reverse-button"
      onclick={onSchemeReverse}><ReverseIcon /></button
    >
    <Separator class="-my-1.5" />
    <OpacityInput
      aria-label="Fill Opacity"
      channel="fill"
      id="fill-opacity-input"
      {layerId}
      bind:opacity
    />
    <ul
      class="palette-menu -mx-2 max-h-44 flex-col overflow-auto rounded-md border border-slate-600 bg-slate-900 shadow-lg open:flex"
      id="color-scheme-options"
      ontoggle={onToggleOptions}
      popover="auto"
      style="width: calc({offsetWidth}px + 1rem);"
    >
      {#each schemes as scheme (scheme)}
        <li class="flex">
          <button
            {@attach focus(() => showOptions && scheme === scale.scheme.id)}
            aria-label={getColorSchemeLabel(scheme)}
            class="flex-1 p-2 hover:bg-slate-700"
            onclick={() => onClickScheme(scheme)}
            popovertarget="color-scheme-options"
            popovertargetaction="hide"
          >
            <ColorPalette
              direction={scale.scheme.direction}
              count={scale.type === 'Categorical' ? undefined : scale.steps}
              {scheme}
            />
          </button>
        </li>
      {/each}
    </ul>
  </div>
</div>

<style lang="postcss">
  @reference 'tailwindcss';

  .palette {
    anchor-name: --palette;
  }

  .palette-menu {
    @apply inset-auto my-2;

    position-anchor: --palette;
    position-area: end center;
    position-try-fallbacks: flip-block;
  }
</style>
