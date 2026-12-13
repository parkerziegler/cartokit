<script lang="ts">
  import AttributeSelect from '#lib/components/data/AttributeSelect.svelte';
  import FieldLabel from '#lib/components/shared/FieldLabel.svelte';
  import NumberInput from '#lib/components/shared/NumberInput.svelte';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';
  import type { CartoKitProportionalSymbolLayer } from '#lib/types/index.ts';

  interface Props {
    layer: CartoKitProportionalSymbolLayer;
  }

  let { layer }: Props = $props();

  async function onMinSizeChange(value: number) {
    const diff: CartoKitDiff = {
      type: 'min-size',
      layerId: layer.id,
      payload: {
        minSize: value
      }
    };

    await applyDiff(diff);
  }

  async function onMaxSizeChange(value: number) {
    const diff: CartoKitDiff = {
      type: 'max-size',
      layerId: layer.id,
      payload: {
        maxSize: value
      }
    };

    await applyDiff(diff);
  }
</script>

<div class="grid grid-cols-[minmax(0,1fr)_min-content] gap-2">
  <AttributeSelect
    layerId={layer.id}
    attributeKind="Quantitative"
    selected={layer.style.size.attribute}
    channel="size"
  />
  <div class="flex items-center gap-2">
    <div class="flex flex-col gap-2">
      <FieldLabel fieldId="min-radius">Min</FieldLabel>
      <div class="ck-field">
        <NumberInput
          id="min-radius"
          min={1}
          value={layer.style.size.min}
          onchange={onMinSizeChange}
        />
      </div>
    </div>
    <div class="flex flex-col gap-2">
      <FieldLabel fieldId="max-radius">Max</FieldLabel>
      <div class="ck-field">
        <NumberInput
          id="max-radius"
          min={1}
          value={layer.style.size.max}
          onchange={onMaxSizeChange}
        />
      </div>
    </div>
  </div>
</div>
