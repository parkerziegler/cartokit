import type { Attachment } from 'svelte/attachments';

/**
 * A Svelte attachment to focus an element when a condition is met.
 *
 * @param predicate A predicate indicating whether the element should be focused.
 * The attachment reruns when any reactive state read by the predicate changes.
 * @returns An {@link Attachment} to be used in a Svelte component.
 */
export function focus<T extends HTMLElement>(
  predicate: () => boolean
): Attachment<T> {
  return (element) => {
    if (predicate()) {
      // By default, browsers don't match :focus-visible when focus is moved
      // programmatically following a mouse click. Opt in to always show it.
      element.focus({ focusVisible: true });
    }
  };
}
