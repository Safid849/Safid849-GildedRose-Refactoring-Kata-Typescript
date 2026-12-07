import type { Item } from './gilded-rose';
import type { ItemUpdater } from './item-updater';

const MIN_QUALITY = 0;
const MAX_QUALITY = 50;

/**
 * Template of a day of aging: update the quality, age the item by one day,
 * then apply the extra change that comes with an expired sell-by date.
 * Subclasses only describe how the quality evolves.
 */
export abstract class BaseItemUpdater implements ItemUpdater {
  update(item: Item): void {
    this.updateQuality(item);
    item.sellIn = item.sellIn - 1;

    if (this.isExpired(item)) {
      this.updateExpiredQuality(item);
    }
  }

  /** Quality change of the day, computed before the sell-by date is decremented. */
  protected abstract updateQuality(item: Item): void;

  /** Additional quality change once the sell-by date has passed. */
  protected abstract updateExpiredQuality(item: Item): void;

  protected increaseQuality(item: Item): void {
    if (item.quality < MAX_QUALITY) {
      item.quality = item.quality + 1;
    }
  }

  /**
   * Removes `points` quality points one at a time, each only while the quality is above the
   * minimum. This keeps the floor without clamping, so the arithmetic stays exactly the
   * original one (e.g. 0.5 becomes -0.5 for an ordinary item).
   */
  protected decreaseQuality(item: Item, points: number): void {
    for (let removed = 0; removed < points; removed++) {
      if (item.quality > MIN_QUALITY) {
        item.quality = item.quality - 1;
      }
    }
  }

  // Subtraction (not "= 0") on purpose: same result for numbers, and it keeps the original
  // JavaScript coercion for unusual values (e.g. NaN for an undefined quality).
  protected resetQuality(item: Item): void {
    item.quality = item.quality - item.quality;
  }

  private isExpired(item: Item): boolean {
    return item.sellIn < 0;
  }
}
