import { ItemUpdaterFactory } from './item-updater-factory';

export class Item {
  name: string;
  sellIn: number;
  quality: number;

  constructor(name, sellIn, quality) {
    this.name = name;
    this.sellIn = sellIn;
    this.quality = quality;
  }
}

export class GildedRose {
  items: Array<Item>;

  private readonly updaterFactory = new ItemUpdaterFactory();

  constructor(items = [] as Array<Item>) {
    if (!Array.isArray(items)) {
      throw new TypeError(`GildedRose needs an array of items, got ${String(items)}`);
    }

    this.items = items;
  }

  updateQuality() {
    for (const item of this.items) {
      this.updaterFactory.createFor(item).update(item);
    }

    return this.items;
  }
}
