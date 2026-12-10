<script lang="ts" module>
  export interface SelectedTab {
    id: string;
    snippet: Snippet;
  }

  export const TabContext = Symbol('tabs');
</script>

<script lang="ts">
  import { setContext, type Snippet } from 'svelte';

  interface Props {
    activeTab?: string;
    bodyClass?: string;
    children: Snippet;
    containerClass?: string;
    tablistClass?: string;
    tablistContainerClass?: string;
    tablistAction?: Snippet;
  }

  let {
    activeTab = $bindable(),
    bodyClass = '',
    children,
    containerClass = '',
    tablistClass = 'flex gap-6 border-b border-b-slate-400 px-4',
    tablistContainerClass = '',
    tablistAction
  }: Props = $props();
  const panelId = $props.id();

  const ctx = $state<{
    panelId: string;
    selectedTab?: SelectedTab;
  }>({
    panelId,
    selectedTab: undefined
  });

  setContext(TabContext, ctx);

  $effect(() => {
    activeTab = ctx.selectedTab?.id;
  });
</script>

<div class={['flex flex-col', containerClass]}>
  <div
    class={[
      'flex shrink-0 items-center justify-between',
      tablistContainerClass
    ]}
  >
    <ul role="tablist" class={['flex-1', tablistClass]}>
      {@render children()}
    </ul>
    {@render tablistAction?.()}
  </div>
  <div
    id={ctx.panelId}
    role="tabpanel"
    aria-labelledby={ctx.selectedTab?.id}
    class={['p-4', bodyClass]}
  >
    {@render ctx.selectedTab?.snippet?.()}
  </div>
</div>
