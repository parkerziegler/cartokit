<script lang="ts">
  import { snakeCase, uniqueId } from 'lodash-es';
  import type { MapSourceDataEvent } from 'maplibre-gl';
  import { getContext } from 'svelte';

  import LineIcon from '#lib/components/icons/LineIcon.svelte';
  import PointIcon from '#lib/components/icons/PointIcon.svelte';
  import PolygonIcon from '#lib/components/icons/PolygonIcon.svelte';
  import LoadingIndicator from '#lib/components/shared/LoadingIndicator.svelte';
  import { applyDiff } from '#lib/core/diff/index.ts';
  import { map } from '#lib/state/map.svelte.ts';
  import type { GalleryItem } from '#lib/types/gallery.ts';
  import { GALLERY_ITEMS } from '#lib/utils/gallery.ts';

  const closeModal = getContext<() => void>('close-modal');

  let loadingId: string | null = $state(null);

  function handleSourceLoaded(layerId: string) {
    return (event: MapSourceDataEvent) => {
      if (event.sourceId === layerId) {
        loadingId = null;
        closeModal();
        map.value!.off('sourcedata', handleSourceLoaded(layerId));
      }
    };
  }

  async function onSelectDataset(item: GalleryItem) {
    loadingId = item.id;

    const layerId = uniqueId(`${snakeCase(item.displayName)}__`);
    const payload = {
      type: item.format,
      displayName: item.displayName,
      location: {
        type: 'api' as const,
        url: item.url
      }
    };

    await applyDiff({
      type: 'add-layer',
      layerId,
      payload
    });

    map.value!.on('sourcedata', handleSourceLoaded(layerId));
  }

  function formatToDisplay(format: GalleryItem['format']) {
    switch (format) {
      case 'flatgeobuf':
        return 'FlatGeobuf';
      case 'geojson':
        return 'GeoJSON';
      case 'geoparquet':
        return 'GeoParquet';
      case 'pmtiles':
        return 'PMTiles';
    }
  }
</script>

<div
  class="grid h-full w-[min(80vw,64rem)] grid-cols-3 gap-x-2 gap-y-1 lg:grid-cols-4"
>
  {#each GALLERY_ITEMS as item (item.id)}
    <button
      class={[
        'relative flex flex-col gap-1 rounded-sm border p-2 text-left transition-colors hover:border-slate-400',
        loadingId === item.id ? 'border-slate-400' : 'border-transparent'
      ]}
      disabled={loadingId !== null}
      onclick={() => onSelectDataset(item)}
    >
      {#if loadingId === item.id}
        <div class="absolute inset-0 z-10 rounded-sm bg-white/20">
          <LoadingIndicator
            class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            variant="lg"
          />
        </div>
      {/if}
      <enhanced:img
        class="rounded-xs"
        alt={item.displayName}
        sizes="(min-width: 80rem) calc(256px - 24px), (min-width: 64rem) calc(20vw - 24px), calc(26.67vw - 24px)"
        src={item.src}
      />
      <div class="mt-2 flex items-center justify-between gap-1">
        <p class="text-xs font-semibold">{item.displayName}</p>
        <span class="shrink-0">
          {#if item.type === 'Line'}
            <LineIcon />
          {:else if item.type === 'Point'}
            <PointIcon />
          {:else if item.type === 'Polygon'}
            <PolygonIcon />
          {/if}
        </span>
      </div>
      <div class="text-2xs flex items-start justify-between gap-2 font-light">
        <p class="text-slate-400">
          {item.attribution}
        </p>
        <p class="rounded-xs bg-slate-700 px-1 py-0.5 font-mono">
          {formatToDisplay(item.format)}
        </p>
      </div>
    </button>
  {/each}
</div>
