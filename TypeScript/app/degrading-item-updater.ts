import { BaseItemUpdater } from './base-item-updater';
import type { Item } from './gilded-rose';

/**
 * Items that lose `degradationRate` quality points per day, and as many again
 * once expired: ordinary items lose 1, Conjured items lose 2.
 */
export class DegradingItemUpdater extends BaseItemUpdater {
  constructor(private readonly degradationRate: number) {
    super();
  }

  protected updateQuality(item: Item): void {
    this.decreaseQuality(item, this.degradationRate);
  }

  protected updateExpiredQuality(item: Item): void {
    this.decreaseQuality(item, this.degradationRate);
  }
}
