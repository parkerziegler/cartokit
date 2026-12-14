<script lang="ts">
  import { tooltip } from '#lib/attachments/tooltip.ts';
  import { onClickOutside } from '#lib/attachments/on-click-outside.ts';
  import { focus } from '#lib/actions/focus.svelte.ts';
  import ColorPalette from '#lib/components/color/ColorPalette.svelte';
  import ReverseIcon from '#lib/components/icons/ReverseIcon.svelte';
  import FieldLabel from '#lib/components/shared/FieldLabel.svelte';
  import OpacityInput from '#lib/components/shared/OpacityInput.svelte';
  import Portal from '#lib/components/shared/Portal.svelte';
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
    onOpacityChange: (opacity: number) => void;
    opacity: number;
    scale:
      | Exclude<QuantitativeColorScale, ContinuousColorScale>
      | CategoricalColorScale;
  }

  let {
    layerId,
    onOpacityChange,
    opacity = $bindable(),
    scale
  }: Props = $props();

  let showOptions = $state(false);
  let offsetHeight = $state(0);
  let offsetWidth = $state(0);
  let x = $state(0);
  let y = $state(0);

  let schemes = $derived(
    scale.type === 'Categorical'
      ? CATEGORICAL_COLOR_SCHEMES
      : QUANTITATIVE_COLOR_SCHEMES
  );

  let trigger: HTMLButtonElement;
  const target = document.getElementById('map') ?? document.body;

  function onClickCurrentScheme() {
    showOptions = !showOptions;
    ({ x, y } = trigger.getBoundingClientRect());
  }

  function onClickOutsideCurrentScheme() {
    showOptions = false;
  }

  async function onClickScheme(
    scheme: CategoricalColorScheme | QuantitativeColorScheme
  ) {
    showOptions = false;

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
</script>

<div class="flex flex-col gap-2">
  <FieldLabel fieldId="color-scheme">Scheme</FieldLabel>
  <div class="ck-field flex gap-2">
    <button
      {@attach onClickOutside({ callback: onClickOutsideCurrentScheme })}
      class="flex-1"
      id="color-scheme"
      bind:offsetHeight
      bind:offsetWidth
      onclick={onClickCurrentScheme}
      bind:this={trigger}
    >
      <ColorPalette
        scheme={scale.scheme.id}
        direction={scale.scheme.direction}
        count={scale.type === 'Categorical' ? undefined : scale.steps}
      />
    </button>
    <button
      onclick={onSchemeReverse}
      data-testid="color-scheme-reverse-button"
      aria-label="Reverse Scheme"
      {@attach tooltip({ content: 'Reverse Scheme' })}><ReverseIcon /></button
    >
    <Separator class="-my-1.5" />
    <OpacityInput
      id="fill-opacity-input"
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
          {#each schemes as scheme (scheme)}
            <li class="flex">
              <button
                onclick={() => onClickScheme(scheme)}
                use:focus={() => scheme === scale.scheme.id}
                aria-label={getColorSchemeLabel(scheme)}
                class="flex-1 p-2 hover:bg-slate-700"
              >
                <ColorPalette
                  {scheme}
                  direction={scale.scheme.direction}
                  count={scale.type === 'Categorical' ? undefined : scale.steps}
                />
              </button>
            </li>
          {/each}
        </ul>
      </Portal>
    {/if}
  </div>
</div>
