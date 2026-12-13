<script lang="ts">
  import { tooltip } from '#lib/attachments/tooltip.ts';
  import MinusIcon from '#lib/components/icons/MinusIcon.svelte';
  import PlusIcon from '#lib/components/icons/PlusIcon.svelte';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';

  interface Props {
    channel: 'fill' | 'stroke';
    layerId: string;
    visible: boolean;
  }

  let { channel, layerId, visible }: Props = $props();

  const LABELS: Record<Props['channel'], string> = {
    fill: 'Fill',
    stroke: 'Stroke'
  };

  let label = $derived(LABELS[channel]);

  async function onRemove() {
    const diff: CartoKitDiff = {
      type: `remove-${channel}`,
      layerId,
      payload: {}
    };

    await applyDiff(diff);
  }

  async function onAdd() {
    const diff: CartoKitDiff = {
      type: `add-${channel}`,
      layerId,
      payload: {}
    };

    await applyDiff(diff);
  }
</script>

{#if visible}
  <button
    onclick={onRemove}
    data-testid="remove-{channel}-button"
    aria-label="Remove {channel}"
    {@attach tooltip({ content: `Remove ${label}` })}
  >
    <MinusIcon />
  </button>
{:else}
  <button
    onclick={onAdd}
    data-testid="add-{channel}-button"
    aria-label="Add {channel}"
    {@attach tooltip({ content: `Add ${label}` })}
  >
    <PlusIcon />
  </button>
{/if}
