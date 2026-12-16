<script lang="ts">
  import AttributeSelect from '#lib/components/data/AttributeSelect.svelte';
  import HeatmapWeightIcon from '#lib/components/icons/HeatmapWeightIcon.svelte';
  import FieldLabel from '#lib/components/shared/FieldLabel.svelte';
  import NumberInput from '#lib/components/shared/NumberInput.svelte';
  import RangeInput from '#lib/components/shared/RangeInput.svelte';
  import Select from '#lib/components/shared/Select.svelte';
  import Separator from '#lib/components/shared/Separator.svelte';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';
  import type { CartoKitHeatmapLayer } from '#lib/types/index.ts';

  interface Props {
    layer: CartoKitHeatmapLayer;
  }

  let { layer }: Props = $props();

  const weightTypeOptions = [
    { value: 'Constant', label: 'Constant' },
    { value: 'Quantitative', label: 'Range' }
  ];

  async function onWeightBoundsMaxChange(value: number) {
    const diff: CartoKitDiff = {
      type: 'heatmap-weight-max',
      layerId: layer.id,
      payload: { max: value }
    };

    await applyDiff(diff);
  }

  async function onWeightBoundsMinChange(value: number) {
    const diff: CartoKitDiff = {
      type: 'heatmap-weight-min',
      layerId: layer.id,
      payload: { min: value }
    };

    await applyDiff(diff);
  }

  async function onWeightTypeChange(
    event: Event & { currentTarget: EventTarget & HTMLSelectElement }
  ) {
    const diff: CartoKitDiff = {
      type: 'heatmap-weight-type',
      layerId: layer.id,
      payload: {
        weightType: event.currentTarget.value as 'Constant' | 'Quantitative'
      }
    };

    await applyDiff(diff);
  }

  async function onWeightValueChange(value: number) {
    const diff: CartoKitDiff = {
      type: 'heatmap-weight-value',
      layerId: layer.id,
      payload: { value }
    };

    await applyDiff(diff);
  }
</script>

{#if layer.style.heatmap.weight.type === 'Constant'}
  <div class="flex flex-col gap-2">
    <Select
      id="heatmap-style-by-select"
      containerClass="flex-1 flex-row items-center"
      fieldClass="flex-1"
      onchange={onWeightTypeChange}
      options={weightTypeOptions}
      selected={layer.style.heatmap.weight.type}
      title="Style by"
    />
    <div class="flex flex-col gap-2">
      <FieldLabel fieldId="heatmap-weight-value">Value</FieldLabel>
      <div class="ck-field flex gap-2">
        <div class="flex gap-1">
          <div class="text-slate-400">
            <HeatmapWeightIcon />
          </div>
          <NumberInput
            id="heatmap-weight-value"
            min={0}
            onchange={onWeightValueChange}
            step={0.1}
            value={layer.style.heatmap.weight.value}
          />
        </div>
        <Separator class="-my-1.5 ml-auto" />
        <RangeInput
          aria-label="Heatmap Weight"
          max={5}
          min={0}
          onchange={onWeightValueChange}
          step={0.1}
          value={layer.style.heatmap.weight.value}
        />
      </div>
    </div>
  </div>
{:else}
  <div class="flex flex-col gap-2">
    <Select
      id="heatmap-style-by-select"
      containerClass="flex-1 flex-row items-center"
      fieldClass="flex-1"
      onchange={onWeightTypeChange}
      options={weightTypeOptions}
      selected={layer.style.heatmap.weight.type}
      title="Style by"
    />
    <div class="grid grid-cols-[minmax(0,1fr)_min-content_min-content] gap-2">
      <AttributeSelect
        attributeKind="Quantitative"
        channel="heatmap-weight"
        layerId={layer.id}
        selected={layer.style.heatmap.weight.attribute}
      />
      <div class="flex flex-col gap-2">
        <FieldLabel fieldId="heatmap-weight-min">Min</FieldLabel>
        <div class="ck-field">
          <NumberInput
            id="heatmap-weight-min"
            min={0}
            onchange={onWeightBoundsMinChange}
            value={layer.style.heatmap.weight.min}
          />
        </div>
      </div>
      <div class="flex flex-col gap-2">
        <FieldLabel fieldId="heatmap-weight-max">Max</FieldLabel>
        <div class="ck-field">
          <NumberInput
            id="heatmap-weight-max"
            min={0}
            onchange={onWeightBoundsMaxChange}
            value={layer.style.heatmap.weight.max}
          />
        </div>
      </div>
    </div>
  </div>
{/if}
