<script lang="ts">
  import { onMount } from 'svelte';

  import { tooltip } from '#lib/attachments/tooltip.ts';
  import GlobeIcon from '#lib/components/icons/GlobeIcon.svelte';
  import { applyDiff, type CartoKitDiff } from '#lib/core/diff/index.ts';
  import { map } from '#lib/state/map.svelte.ts';
  import { ir } from '#lib/stores/ir.ts';
  import { registerKeybinding } from '#lib/utils/keybinding.ts';

  onMount(() => {
    const deregisterKeybinding = registerKeybinding('g', onToggleGlobe);

    return deregisterKeybinding;
  });

  async function onToggleGlobe() {
    const currentProjection = map.value!.getProjection();
    const nextProjection =
      currentProjection?.type === 'globe' ? 'mercator' : 'globe';

    const diff: CartoKitDiff = {
      type: 'projection',
      payload: {
        projection: nextProjection
      }
    };

    await applyDiff(diff);
  }
</script>

<div
  class="flex self-center"
  {@attach tooltip({
    content: 'Globe',
    keybinding: 'G',
    offsetValue: 12
  })}
>
  <div class="self-center">
    <span
      class={[
        'group relative flex h-6 w-10 items-center rounded-[6px] border border-slate-600 transition-colors',
        {
          'bg-slate-600 hover:bg-slate-700': $ir.projection === 'mercator',
          'bg-ck hover:bg-ck-light border-white': $ir.projection === 'globe'
        }
      ]}
    >
      <span class="absolute inset-0 z-10 m-0 h-full w-full opacity-0">
        <input
          class="absolute inset-0 z-10 m-0 h-full w-full opacity-0"
          aria-label="Globe"
          onchange={onToggleGlobe}
          type="checkbox"
        /></span
      >
      <div
        class={[
          'flex h-[22px] w-[22px] translate-x-0 items-center justify-center rounded-[5px] bg-slate-400 text-white shadow-sm transition-transform group-has-[input:checked]:translate-x-4',
          {
            'translate-x-4': $ir.projection === 'globe'
          }
        ]}
      >
        <GlobeIcon />
      </div></span
    >
  </div>
</div>
