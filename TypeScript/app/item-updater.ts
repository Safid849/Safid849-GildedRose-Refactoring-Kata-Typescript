import type { Item } from './gilded-rose';

/**
 * Applies one day of aging to an item, according to the rules of its kind.
 */
export interface ItemUpdater {
  update(item: Item): void;
}
