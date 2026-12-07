import { AgedBrieUpdater } from './aged-brie-updater';
import { BackstagePassUpdater } from './backstage-pass-updater';
import { DegradingItemUpdater } from './degrading-item-updater';
import type { Item } from './gilded-rose';
import type { ItemUpdater } from './item-updater';
import { SulfurasUpdater } from './sulfuras-updater';

const AGED_BRIE = 'Aged Brie';
const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';

const CONJURED_PREFIX = 'Conjured';

const NORMAL_DEGRADATION_RATE = 1;
const CONJURED_DEGRADATION_RATE = 2;

/**
 * Chooses the updater matching an item: by exact name, then Conjured items by name prefix,
 * ordinary rules being the default.
 */
export class ItemUpdaterFactory {
  private readonly updatersByName: ReadonlyArray<[string, ItemUpdater]> = [
    [AGED_BRIE, new AgedBrieUpdater()],
    [BACKSTAGE_PASSES, new BackstagePassUpdater()],
    [SULFURAS, new SulfurasUpdater()],
  ];

  private readonly conjuredUpdater: ItemUpdater = new DegradingItemUpdater(CONJURED_DEGRADATION_RATE);

  private readonly defaultUpdater: ItemUpdater = new DegradingItemUpdater(NORMAL_DEGRADATION_RATE);

  createFor(item: Item): ItemUpdater {
    // Loose equality (==) is intentional: it keeps the exact JavaScript semantics of the
    // original code (e.g. a name given as ['Aged Brie'] still matches). Locked by the tests.
    const match = this.updatersByName.find(([name]) => item.name == name);

    if (match) {
      return match[1];
    }

    return this.isConjured(item) ? this.conjuredUpdater : this.defaultUpdater;
  }

  // String(): at runtime a name is not always a string (null, undefined...), and such items stay ordinary.
  private isConjured(item: Item): boolean {
    return String(item.name).startsWith(CONJURED_PREFIX);
  }
}
