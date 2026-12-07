import { BaseItemUpdater } from './base-item-updater';
import type { Item } from './gilded-rose';

const DOUBLE_INCREASE_BELOW = 11;
const TRIPLE_INCREASE_BELOW = 6;

/**
 * Backstage passes gain value as the concert approaches (+2 below 11 days,
 * +3 below 6 days) and become worthless once the concert is over.
 */
export class BackstagePassUpdater extends BaseItemUpdater {
  protected updateQuality(item: Item): void {
    this.increaseQuality(item);

    if (item.sellIn < DOUBLE_INCREASE_BELOW) {
      this.increaseQuality(item);
    }

    if (item.sellIn < TRIPLE_INCREASE_BELOW) {
      this.increaseQuality(item);
    }
  }

  protected updateExpiredQuality(item: Item): void {
    this.resetQuality(item);
  }
}
