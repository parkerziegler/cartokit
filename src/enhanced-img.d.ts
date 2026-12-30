// @sveltejs/enhanced-img only declares types for imports ending in `?enhanced`.
// This covers imports with additional directives, e.g. `?w=256;512&enhanced`.
declare module '*&enhanced' {
  import type { Picture } from '@sveltejs/enhanced-img';

  const value: Picture;
  export default value;
}
