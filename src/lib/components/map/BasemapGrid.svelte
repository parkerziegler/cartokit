<script lang="ts">
  import { getContext } from 'svelte';

  import Button from '#lib/components/shared/Button.svelte';
  import FieldLabel from '#lib/components/shared/FieldLabel.svelte';
  import TextInput from '#lib/components/shared/TextInput.svelte';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';
  import { ir } from '#lib/stores/ir.ts';
  import type { ThemeMode } from '#lib/types/index.ts';
  import type { Basemap, BasemapProvider } from '#lib/types/basemap.ts';
  import { BASEMAPS, TILE_URLS } from '#lib/utils/basemap.ts';

  interface Props {
    provider: BasemapProvider;
  }

  let { provider }: Props = $props();
  let tileUrl = $state(
    $ir.basemap.provider === 'Custom' ? $ir.basemap.url : ''
  );

  const closeModal = getContext<() => void>('close-modal');

  function onTileUrlInput(
    event: Event & { currentTarget: EventTarget & HTMLInputElement }
  ) {
    tileUrl = event.currentTarget.value;
  }

  function onSelectBasemap(
    tileUrl: string,
    mode: ThemeMode,
    beforeId: Basemap['beforeId']
  ) {
    return async function updateBasemap() {
      const diff: CartoKitDiff = {
        type: 'basemap',
        payload: {
          url: tileUrl,
          provider,
          mode,
          beforeId
        }
      };

      await applyDiff(diff);

      closeModal();
    };
  }
</script>

{#if provider === 'Custom'}
  <form class="flex min-w-xl flex-col gap-4">
    <div class="flex flex-col gap-2">
      <FieldLabel fieldId="tile-url">Tile URL</FieldLabel>
      <TextInput
        id="tile-url"
        oninput={onTileUrlInput}
        placeholder="(e.g., https://www.openhistoricalmap.org/map-styles/woodblock/woodblock.json)"
        value={tileUrl}
      />
    </div>
    <Button
      class="mt-2 self-end"
      disabled={!tileUrl || tileUrl === $ir.basemap.url}
      onclick={onSelectBasemap(tileUrl, 'light', undefined)}>Apply</Button
    >
  </form>
{:else}
  <div
    class="grid h-full w-[min(80vw,64rem)] grid-cols-3 gap-x-2 gap-y-1 lg:grid-cols-4"
  >
    {#each BASEMAPS[provider] as basemap (basemap.tileId)}
      <button
        class={[
          'flex flex-col rounded-sm border p-2 transition-colors hover:border-slate-400',
          TILE_URLS[provider](basemap.tileId) === $ir.basemap.url
            ? 'border-slate-400'
            : 'border-transparent'
        ]}
        onclick={onSelectBasemap(
          TILE_URLS[provider](basemap.tileId),
          basemap.mode,
          basemap.beforeId
        )}
      >
        <enhanced:img
          class="rounded-xs"
          alt="tiles-{basemap.tileId}"
          sizes="(min-width: 80rem) calc(256px - 24px), (min-width: 64rem) calc(20vw - 24px), calc(26.67vw - 24px)"
          src={basemap.src}
        />
        <p class="mt-2 text-sm font-semibold">{basemap.title}</p>
      </button>
    {/each}
  </div>
{/if}
