<script lang="ts">
  import CodeEditor from '#lib/components/shared/CodeEditor.svelte';

  interface Props {
    doc: string;
    language: 'css' | 'html' | 'javascript' | 'json' | 'typescript';
  }

  let { doc, language }: Props = $props();
</script>

<div class="flex w-full flex-col overflow-hidden">
  <CodeEditor
    class="overflow-hidden border-l-transparent"
    config={{
      kind: 'readonly',
      doc,
      language
    }}
    testId="program-editor"
  />
</div>
