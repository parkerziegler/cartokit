<script lang="ts">
  import { fade } from 'svelte/transition';
</script>

<svg
  aria-hidden="true"
  fill="none"
  height="24"
  viewBox="0 0 24 24"
  width="24"
  xmlns="http://www.w3.org/2000/svg"
  in:fade={{ duration: 100, delay: 100 }}
  out:fade={{ duration: 100 }}
>
  <path
    clip-rule="evenodd"
    d="M19.5607 7.99999L19.0303 8.53032L10.2374 17.3232C9.55403 18.0066 8.44599 18.0066 7.76257 17.3232L4.96968 14.5303L4.43935 14L5.50001 12.9393L6.03034 13.4697L8.82323 16.2626C8.92086 16.3602 9.07915 16.3602 9.17678 16.2626L17.9697 7.46966L18.5 6.93933L19.5607 7.99999Z"
    fill="currentColor"
    fill-rule="evenodd"
  />
</svg>
