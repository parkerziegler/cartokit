<script generics="T" lang="ts">
  import type { Snippet } from 'svelte';
  import type { ChangeEventHandler } from 'svelte/elements';

  import FieldLabel from '#lib/components/shared/FieldLabel.svelte';

  interface Option<T> {
    value: T;
    label: string;
  }

  interface Props {
    'aria-label'?: string;
    action?: Snippet;
    selected: T;
    onchange: ChangeEventHandler<HTMLSelectElement>;
    id: string;
    options: Option<T>[];
    title?: string;
    class?: string;
    containerClass?: string;
    fieldClass?: string;
  }

  let ref = $state<HTMLSelectElement | HTMLDivElement>();

  let {
    'aria-label': ariaLabel,
    action,
    selected,
    onchange,
    id,
    options = [],
    title = '',
    class: className = '',
    containerClass = '',
    fieldClass = ''
  }: Props = $props();

  export function getBoundingClientRect() {
    return ref!.getBoundingClientRect();
  }
</script>

{#snippet Select(options: Option<T>[])}
  <div class={['ck-field flex h-7.5 gap-0.5', fieldClass]}>
    <select
      {id}
      class={['flex-1', className]}
      aria-label={ariaLabel}
      {onchange}
      value={selected}
    >
      {#each options as option (option.value)}
        <option selected={option.value === selected} value={option.value}
          >{option.label}</option
        >
      {/each}
    </select>
    {#if action}
      {@render action()}
    {/if}
  </div>
{/snippet}

{#if title}
  <div bind:this={ref} class={['flex flex-col gap-2', containerClass]}>
    <FieldLabel fieldId={id}>
      {title}
    </FieldLabel>
    {@render Select(options)}
  </div>
{:else}
  {@render Select(options)}
{/if}
