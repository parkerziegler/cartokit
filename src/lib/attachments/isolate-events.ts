import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';

/**
 * A Svelte attachment to stop events from propagating past an element.
 *
 * @param events The event types to stop.
 * @returns An {@link Attachment} to be used in a Svelte component.
 */
export function isolateEvents<T extends HTMLElement>(
  events: (keyof HTMLElementEventMap)[]
): Attachment<T> {
  return (element) => {
    const offs = events.map((type) =>
      on(element, type, (event) => event.stopPropagation())
    );

    return () => offs.forEach((off) => off());
  };
}
