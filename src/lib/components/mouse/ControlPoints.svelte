<script lang="ts">
  import { type GeoJSONSource } from 'maplibre-gl';
  import { get } from 'svelte/store';

  import ControlPoint from '#lib/components/mouse/ControlPoint.svelte';
  import { db } from '#lib/state/db.svelte.ts';
  import { map } from '#lib/state/map.svelte.ts';
  import { ir } from '#lib/stores/ir.ts';
  import { invalidatePreviewQueries, quoteIdentifier } from '#lib/utils/db.ts';
  import { getLayerAncestorId } from '#lib/utils/ir.ts';
  import type { Direction } from '#lib/types/transformation.ts';
  import BufferParams from '../transformation/BufferParams.svelte';
  import {
    generateViewportTransformationQuery,
    runPreviewQuery
  } from '#lib/utils/db.ts';
  import { applyDiff } from '#lib/core/diff/index.ts';

  interface Props {
    featureId: number;
    layerId: string;
  }

  let { featureId, layerId }: Props = $props();

  const parentLayerId = $derived(getLayerAncestorId($ir, layerId));
  const table = $derived.by(() => {
    const { source } = $ir.layers[layerId];

    return source.type === 'table' ? source.table : undefined;
  });
  const bufferDistance = $derived.by(() => {
    const { source } = $ir.layers[layerId];

    return source.type === 'table' &&
      source.location.transformation.type === 'Buffer'
      ? source.location.transformation.args.distance
      : undefined;
  });

  let locations = $state<{ direction: Direction; lat: number; lng: number }[]>(
    []
  );
  let delta = $state(0);

  async function dropControlPoints(
    featureId: number,
    layerId: string,
    signal: AbortSignal
  ) {
    // Avoid subscribing to the IR — otherwise, any IR update will re-call this
    // function via the $effect below.
    const source = get(ir).layers[layerId].source;

    if (
      source.type !== 'table' ||
      source.location.transformation.type !== 'Buffer'
    ) {
      return;
    }

    const geom = quoteIdentifier(source.table.geometryColumn);
    const { west, south, east, north } = (
      await db.value!.conn.query(`
      SELECT
        ST_XMin(${geom}) AS west,
        ST_YMin(${geom}) AS south,
        ST_XMax(${geom}) AS east,
        ST_YMax(${geom}) AS north
      FROM ${layerId}
      WHERE rowid = ${featureId};`)
    ).toArray()[0];

    if (signal.aborted) {
      return;
    }

    locations = [
      { direction: 'North', lng: (east - west) / 2 + west, lat: north },
      { direction: 'East', lng: east, lat: (north - south) / 2 + south },
      { direction: 'South', lng: (east - west) / 2 + west, lat: south },
      { direction: 'West', lng: west, lat: (north - south) / 2 + south }
    ];
  }

  async function preview(delta: number) {
    if (!layerId || !parentLayerId || !table || bufferDistance === undefined) {
      return;
    }

    // Preview the new buffer on features in the viewport only.
    const bounds = map.value!.getBounds();
    const query = generateViewportTransformationQuery({
      parentLayerId,
      transformation: {
        type: 'Buffer',
        args: { distance: bufferDistance + delta }
      },
      table,
      bounds: [
        bounds.getWest(),
        bounds.getSouth(),
        bounds.getEast(),
        bounds.getNorth()
      ]
    });
    const geojson = await runPreviewQuery(db.value!.conn, query);

    // Superseded by a newer preview, or invalidated on dragend.
    if (!geojson) {
      return;
    }

    map.value!.getSource<GeoJSONSource>(layerId)?.setData(geojson);
  }

  async function commit(committedDelta: number) {
    if (
      !layerId ||
      typeof featureId !== 'number' ||
      bufferDistance === undefined
    ) {
      return;
    }

    await invalidatePreviewQueries(db.value!.conn);

    await applyDiff({
      type: 'update-buffer-distance',
      layerId,
      payload: {
        distance: bufferDistance + committedDelta
      }
    });

    // Re-derive the origins from the rebuilt geometry.
    await dropControlPoints(featureId, layerId, new AbortController().signal);

    delta = 0;
  }

  async function onInput(distance: number) {
    if (bufferDistance === undefined) {
      return;
    }

    delta = distance - bufferDistance;
    await preview(delta);
  }

  async function onChange(distance: number) {
    if (bufferDistance === undefined) {
      return;
    }

    delta = distance - bufferDistance;
    await commit(delta);
  }

  $effect(() => {
    delta = 0;
    locations = [];

    const controller = new AbortController();
    void dropControlPoints(featureId, layerId, controller.signal);

    return () => {
      controller.abort();
    };
  });
</script>

{#if bufferDistance && table}
  {#each locations as { direction, lat, lng } (direction)}
    <ControlPoint
      bind:delta
      {direction}
      {lat}
      {lng}
      ondrag={preview}
      ondragend={commit}
    >
      {#if direction === 'East'}
        <BufferParams
          distance={bufferDistance + delta}
          onchange={onChange}
          oninput={onInput}
          class="absolute gap-4 rounded bg-slate-900"
          style="left: anchor(--control-point-East right); bottom: anchor(--control-point-East top);"
        />
      {/if}
    </ControlPoint>
  {/each}
{/if}
