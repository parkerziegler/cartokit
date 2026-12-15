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

  let label = $derived(
    `${channel.charAt(0).toLocaleUpperCase()}${channel.slice(1)}`
  );

  async function onAdd() {
    const diff: CartoKitDiff = {
      type: `add-${channel}`,
      layerId,
      payload: {}
    };

    await applyDiff(diff);
  }

  async function onRemove() {
    const diff: CartoKitDiff = {
      type: `remove-${channel}`,
      layerId,
      payload: {}
    };

    await applyDiff(diff);
  }
</script>

{#if visible}
  <button
    {@attach tooltip({ content: `Remove ${label}` })}
    aria-label="Remove {channel}"
    data-testid="remove-{channel}-button"
    onclick={onRemove}
  >
    <MinusIcon />
  </button>
{:else}
  <button
    {@attach tooltip({ content: `Add ${label}` })}
    aria-label="Add {channel}"
    data-testid="add-{channel}-button"
    onclick={onAdd}
  >
    <PlusIcon />
  </button>
{/if}
