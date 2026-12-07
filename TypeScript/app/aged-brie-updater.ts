import { BaseItemUpdater } from './base-item-updater';
import type { Item } from './gilded-rose';

/**
 * Aged Brie gains quality as it ages, twice as fast once expired.
 */
export class AgedBrieUpdater extends BaseItemUpdater {
  protected updateQuality(item: Item): void {
    this.increaseQuality(item);
  }

  protected updateExpiredQuality(item: Item): void {
    this.increaseQuality(item);
  }
}
