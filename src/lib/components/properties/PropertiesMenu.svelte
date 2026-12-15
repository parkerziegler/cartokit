<script lang="ts">
  import type { Map } from 'maplibre-gl';

  import DownloadData from '#lib/components/data/DownloadData.svelte';
  import ViewData from '#lib/components/data/ViewData.svelte';
  import CloseIcon from '#lib/components/icons/CloseIcon.svelte';
  import LayerTypeSelect from '#lib/components/layer-types/LayerTypeSelect.svelte';
  import ChoroplethPropertiesPanel from '#lib/components/properties/ChoroplethPropertiesPanel.svelte';
  import HeatmapPropertiesPanel from '#lib/components/properties/HeatmapPropertiesPanel.svelte';
  import LinePropertiesPanel from '#lib/components/properties/LinePropertiesPanel.svelte';
  import PointPropertiesPanel from '#lib/components/properties/PointPropertiesPanel.svelte';
  import PolygonPropertiesPanel from '#lib/components/properties/PolygonPropertiesPanel.svelte';
  import ProportionalSymbolPropertiesPanel from '#lib/components/properties/ProportionalSymbolPropertiesPanel.svelte';
  import Menu from '#lib/components/shared/Menu.svelte';
  import MenuItem from '#lib/components/shared/MenuItem.svelte';
  import MenuTitle from '#lib/components/shared/MenuTitle.svelte';
  import SourceLayerSelect from '#lib/components/vector/SourceLayerSelect.svelte';
  import { feature } from '#lib/state/feature.svelte.ts';
  import { layerId } from '#lib/state/layerId.svelte.ts';
  import { layout } from '#lib/stores/layout.ts';
  import type { CartoKitLayer } from '#lib/types/index.ts';

  interface Props {
    map: Map;
    layer: CartoKitLayer;
  }

  let { map, layer }: Props = $props();

  function onPropertiesMenuClose() {
    if (feature.value?.id !== undefined) {
      map.removeFeatureState(
        {
          source: feature.value.sourceId,
          sourceLayer: feature.value.sourceLayerId,
          id: feature.value.id
        },
        'selected'
      );
    }

    feature.value = null;
    layerId.value = null;

    if ($layout.dataVisible) {
      layout.update((layout) => {
        layout.dataVisible = false;

        return layout;
      });
    }
  }
</script>

{#snippet PropertiesEditor(layer: CartoKitLayer)}
  {#if layer.source.type === 'pmtiles'}
    <MenuItem title="Source Layer">
      <SourceLayerSelect layerId={layer.id} source={layer.source} />
    </MenuItem>
  {/if}
  <MenuItem title="Layer Type">
    <LayerTypeSelect {layer} />
  </MenuItem>
  {#if layer.type === 'Choropleth'}
    <ChoroplethPropertiesPanel {layer} />
  {:else if layer.type === 'Heatmap'}
    <HeatmapPropertiesPanel {layer} />
  {:else if layer.type === 'Line'}
    <LinePropertiesPanel {layer} />
  {:else if layer.type === 'Point'}
    <PointPropertiesPanel {layer} />
  {:else if layer.type === 'Polygon'}
    <PolygonPropertiesPanel {layer} />
  {:else if layer.type === 'Proportional Symbol'}
    <ProportionalSymbolPropertiesPanel {layer} />
  {/if}
{/snippet}

<Menu
  id="properties"
  class={[
    'ease-cubic-out absolute top-4 z-10 max-h-[calc(100%-9rem)] w-70 overflow-auto transition-[max-height,right,width] duration-[200ms,400ms,200ms]',
    // Offset using right rather than translate. As of December 2026, Firefox
    // ignores transforms on ancestors of an anchor when positioning anchored
    // elements. We can switch this to transform once Firefox 164 lands:
    // https://bugzilla.mozilla.org/show_bug.cgi?id=1993692.
    $layout.sourceVisible
      ? 'right-[calc(var(--source-width)+1rem)]'
      : 'right-4',
    {
      'max-h-[calc(100%-25.25rem)]': $layout.dataVisible
    }
  ]}
>
  <MenuTitle class="mr-4"
    >{layer.displayName}
    {#snippet action()}
      <button
        onclick={onPropertiesMenuClose}
        data-testid="close-properties-menu-button"
        aria-label="Close"
      >
        <CloseIcon />
      </button>
    {/snippet}
    {#snippet subtitle()}
      <div class="flex gap-2">
        <ViewData />
        {#if layer.source.type !== 'pmtiles'}
          <DownloadData {layer} />
        {/if}
      </div>
    {/snippet}
  </MenuTitle>
  {@render PropertiesEditor(layer)}
</Menu>
