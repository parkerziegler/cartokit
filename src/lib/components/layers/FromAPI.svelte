<script lang="ts">
  import { snakeCase, uniqueId } from 'lodash-es';
  import type { MapSourceDataEvent } from 'maplibre-gl';
  import { getContext } from 'svelte';

  import AlertIcon from '#lib/components/icons/AlertIcon.svelte';
  import Alert from '#lib/components/shared/Alert.svelte';
  import Button from '#lib/components/shared/Button.svelte';
  import FieldLabel from '#lib/components/shared/FieldLabel.svelte';
  import TextInput from '#lib/components/shared/TextInput.svelte';
  import { applyDiff } from '#lib/core/diff/index.ts';
  import { map } from '#lib/state/map.svelte.ts';
  import type { CartoKitSource } from '#lib/types/source.ts';
  import { extname } from '#lib/utils/file.ts';

  const closeModal = getContext<() => void>('close-modal');

  let endpoint = $state('');
  let displayName = $state('');
  let dataLoading = $state(false);
  let error = $state('');

  function onEndpointInput(
    event: Event & { currentTarget: EventTarget & HTMLInputElement }
  ) {
    endpoint = event.currentTarget.value;
  }

  function onDisplayNameInput(
    event: Event & { currentTarget: EventTarget & HTMLInputElement }
  ) {
    displayName = event.currentTarget.value;
  }

  function handleSourceLoaded(layerId: string) {
    return (event: MapSourceDataEvent) => {
      if (event.sourceId === layerId) {
        dataLoading = false;
        error = '';
        endpoint = '';
        displayName = '';

        closeModal();
        map.value!.off('sourcedata', handleSourceLoaded(layerId));
      }
    };
  }

  async function onSubmit(
    event: Event & { currentTarget: EventTarget & HTMLFormElement }
  ) {
    event.preventDefault();

    if (!endpoint || !displayName) {
      return;
    }

    dataLoading = true;
    error = '';

    try {
      const layerId = uniqueId(`${snakeCase(displayName)}__`);
      const ext = extname(endpoint);
      let type: CartoKitSource['type'];

      switch (ext) {
        case '.fgb':
          type = 'flatgeobuf';
          break;
        case '.geojson':
        case '.json':
          type = 'geojson';
          break;
        case '.geoparquet':
        case '.parquet':
          type = 'geoparquet';
          break;
        case '.pmtiles':
          type = 'pmtiles';
          break;
        case '.zip':
          type = 'shapefile';
          break;
        default:
          throw new Error(
            "Invalid file extension, expected one of: '.fgb', '.geojson', '.geoparquet', '.json', '.parquet', '.pmtiles', '.zip'"
          );
      }

      const payload = {
        type,
        displayName,
        location: {
          type: 'api' as const,
          url: endpoint
        }
      };

      await applyDiff({
        type: 'add-layer',
        layerId,
        payload
      });

      map.value!.on('sourcedata', handleSourceLoaded(layerId));

      endpoint = '';
      displayName = '';
    } catch (e) {
      error =
        e instanceof Error
          ? e.message
          : 'Failed to add layer. Check the endpoint and try again.';
    } finally {
      dataLoading = false;
    }
  }
</script>

<form class="flex w-lg flex-col gap-4" onsubmit={onSubmit}>
  <div class="flex flex-col gap-2">
    <FieldLabel fieldId="from-endpoint-input">Endpoint</FieldLabel>
    <TextInput
      id="from-endpoint-input"
      class="w-full"
      oninput={onEndpointInput}
      placeholder="(e.g., https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson)"
      value={endpoint}
    />
  </div>
  <div class="flex flex-col gap-2">
    <FieldLabel fieldId="display-name-input">Display Name</FieldLabel>
    <TextInput
      id="display-name-input"
      class="w-full"
      oninput={onDisplayNameInput}
      placeholder="(e.g., Earthquakes)"
      value={displayName}
    />
  </div>
  {#if error}
    <Alert kind="error" message={error}>
      {#snippet icon()}
        <AlertIcon />
      {/snippet}
    </Alert>
  {/if}
  <Button
    class="self-end"
    disabled={!endpoint || !displayName}
    loading={dataLoading}>Add</Button
  >
</form>
