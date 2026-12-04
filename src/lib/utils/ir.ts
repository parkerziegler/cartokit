import type { CartoKitIR } from '#lib/types/index.ts';

/**
 * Get the ids of the layers derived from the queried layer, directly or
 * transitively. This includes soft-deleted layers whose data is still required
 * to support downstream layers that are rendered.
 *
 * @param ir The {@link CartoKitIR}.
 * @param parentLayerId The id of the parent layer.
 * @returns The ids of the descendant layers, ordered such that each layer
 * precedes its own descendants.
 */
export function getTransitiveLayerDescendants(
  ir: CartoKitIR,
  parentLayerId: string
): Set<string> {
  const descendants = new Set<string>();

  for (const layer of Object.values(ir.layers)) {
    if (
      layer.source.type === 'table' &&
      layer.source.location.parentLayerId === parentLayerId &&
      isLayerDataRequired(ir, layer.id)
    ) {
      descendants.add(layer.id);

      // Recursive call.
      for (const descendant of getTransitiveLayerDescendants(ir, layer.id)) {
        descendants.add(descendant);
      }
    }
  }

  return descendants;
}

/**
 * Determine whether any layer requires the queried layer's data, directly or
 * transitively.
 *
 * This extends to soft-deleted layers, whose data may need to be kept to
 * support downstream layers that are still rendered.
 *
 * @param ir The {@link CartoKitIR}.
 * @param parentLayerId The id of the parent layer.
 * @returns A Boolean value indicating whether the parent layer's table is read
 * by a layer whose data is required.
 */
export function hasDescendantsRequiringData(
  ir: CartoKitIR,
  parentLayerId: string
): boolean {
  return Object.values(ir.layers).some(
    (layer) =>
      layer.source.type === 'table' &&
      layer.source.location.parentLayerId === parentLayerId &&
      isLayerDataRequired(ir, layer.id)
  );
}

/**
 * Determine whether a layer's data is still required, either because the layer
 * itself is rendered or because a layer that is rendered derives from it,
 * directly or transitively.
 *
 * A soft-deleted layer stays in the {@link CartoKitIR} so that its dependents
 * can keep reading its data. Once the last of those dependents is removed, the
 * layer is orphaned and its data is no longer required.
 *
 * @param ir The {@link CartoKitIR}.
 * @param layerId The id of the layer.
 * @returns A Boolean value indicating whether the layer's data is required.
 */
export function isLayerDataRequired(ir: CartoKitIR, layerId: string): boolean {
  return (
    !ir.layers[layerId].layout.deleted ||
    hasDescendantsRequiringData(ir, layerId)
  );
}

/**
 * Get the ancestor layerId (parentLayerId) for a layer.
 *
 * @param ir The {@link CartoKitIR}.
 * @param layerId The id of the layer.
 * @return The queried layer's parentLayerId, or undefined if it has none.
 */
export function getLayerAncestorId(
  ir: CartoKitIR,
  layerId: string
): string | undefined {
  const layer = ir.layers[layerId];

  if (layer.source.type === 'table') {
    return layer.source.location.parentLayerId;
  }

  return undefined;
}
