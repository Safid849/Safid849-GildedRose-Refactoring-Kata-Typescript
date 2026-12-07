import { Item, GildedRose } from '@/gilded-rose';
import * as fs from 'fs';
import * as path from 'path';

const AGED_BRIE = 'Aged Brie';
const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const CONJURED_MANA_CAKE = 'Conjured Mana Cake';
const GOLDEN_MASTER_PATH = path.join(__dirname, '..', 'golden-master.json');

describe('Gilded Rose characterization', () => {
  it('decreases ordinary quality once before expiration', () => {
    const item = new Item('Elixir of the Mongoose', 2, 10);

    update(item);

    expect(item.sellIn).toBe(1);
    expect(item.quality).toBe(9);
  });

  it('decreases ordinary quality twice after expiration', () => {
    const item = new Item('Elixir of the Mongoose', 0, 10);

    update(item);

    expect(item.sellIn).toBe(-1);
    expect(item.quality).toBe(8);
  });

  it('does not decrease ordinary quality below zero', () => {
    const item = new Item('Elixir of the Mongoose', 0, 0);

    update(item);

    expect(item.quality).toBe(0);
  });

  it('increases Aged Brie once before expiration and twice after it', () => {
    const fresh = new Item(AGED_BRIE, 2, 10);
    const expired = new Item(AGED_BRIE, 0, 10);

    update(fresh, expired);

    expect(fresh.quality).toBe(11);
    expect(expired.quality).toBe(12);
  });

  it('does not increase Aged Brie above fifty', () => {
    const item = new Item(AGED_BRIE, 0, 50);

    update(item);

    expect(item.quality).toBe(50);
  });

  it('uses the original sellIn value for backstage thresholds', () => {
    const elevenDays = new Item(BACKSTAGE_PASSES, 11, 10);
    const tenDays = new Item(BACKSTAGE_PASSES, 10, 10);
    const sixDays = new Item(BACKSTAGE_PASSES, 6, 10);
    const fiveDays = new Item(BACKSTAGE_PASSES, 5, 10);

    update(elevenDays, tenDays, sixDays, fiveDays);

    expect(elevenDays.quality).toBe(11);
    expect(tenDays.quality).toBe(12);
    expect(sixDays.quality).toBe(12);
    expect(fiveDays.quality).toBe(13);
  });

  it('sets expired backstage quality to zero', () => {
    const item = new Item(BACKSTAGE_PASSES, 0, 49);

    update(item);

    expect(item.sellIn).toBe(-1);
    expect(item.quality).toBe(0);
  });

  it('does not change Sulfuras quality or sellIn', () => {
    const item = new Item(SULFURAS, 0, 80);

    update(item);

    expect(item.sellIn).toBe(0);
    expect(item.quality).toBe(80);
  });

  it('treats unknown items as ordinary items', () => {
    const item = new Item('unknown', 2, 10);

    update(item);

    expect(item.quality).toBe(9);
  });

  it('degrades Conjured items twice as fast before expiration', () => {
    const item = new Item(CONJURED_MANA_CAKE, 2, 10);

    update(item);

    expect(item.sellIn).toBe(1);
    expect(item.quality).toBe(8);
  });

  it('degrades Conjured items by four points once expired', () => {
    const item = new Item(CONJURED_MANA_CAKE, 0, 10);

    update(item);

    expect(item.sellIn).toBe(-1);
    expect(item.quality).toBe(6);
  });

  it('never degrades Conjured quality below zero', () => {
    const oneLeft = new Item(CONJURED_MANA_CAKE, 2, 1);
    const expiredWithThreeLeft = new Item(CONJURED_MANA_CAKE, 0, 3);
    const empty = new Item(CONJURED_MANA_CAKE, 2, 0);

    update(oneLeft, expiredWithThreeLeft, empty);

    expect(oneLeft.quality).toBe(0);
    expect(expiredWithThreeLeft.quality).toBe(0);
    expect(empty.quality).toBe(0);
  });

  it('only treats names starting with Conjured as Conjured', () => {
    const item = new Item('Not Conjured Mana Cake', 2, 10);

    update(item);

    expect(item.quality).toBe(9);
  });

  it('preserves JavaScript loose name matching for an array containing Aged Brie', () => {
    const item = new Item('unknown', 2, 10);
    setRuntimeValue(item, 'name', [AGED_BRIE]);

    update(item);

    expect(item.quality).toBe(11);
  });

  it('treats null, undefined, zero, empty, zero-string, and empty-array names as ordinary', () => {
    const unusualNames: unknown[] = [null, undefined, 0, '', '0', []];
    const items = unusualNames.map(() => new Item('unknown', 2, 10));

    items.forEach((item, index) => {
      setRuntimeValue(item, 'name', unusualNames[index]);
    });

    update(...items);

    items.forEach((item) => {
      expect(item.quality).toBe(9);
      expect(item.sellIn).toBe(1);
    });
  });

  it('preserves JavaScript addition coercion for unusual quality values', () => {
    const emptyStringQuality = new Item(AGED_BRIE, 2, 0);
    const zeroStringQuality = new Item(AGED_BRIE, 2, 0);
    const nullQuality = new Item(AGED_BRIE, 2, 0);
    const emptyArrayQuality = new Item(AGED_BRIE, 2, 0);
    setRuntimeValue(emptyStringQuality, 'quality', '');
    setRuntimeValue(zeroStringQuality, 'quality', '0');
    setRuntimeValue(nullQuality, 'quality', null);
    setRuntimeValue(emptyArrayQuality, 'quality', []);

    update(emptyStringQuality, zeroStringQuality, nullQuality, emptyArrayQuality);

    expect(readRuntimeValue(emptyStringQuality, 'quality')).toBe('1');
    expect(readRuntimeValue(zeroStringQuality, 'quality')).toBe('01');
    expect(readRuntimeValue(nullQuality, 'quality')).toBe(1);
    expect(readRuntimeValue(emptyArrayQuality, 'quality')).toBe('1');
  });

  it('leaves undefined quality unchanged and decrements undefined sellIn to NaN', () => {
    const item = new Item('unknown', 0, 0);
    setRuntimeValue(item, 'quality', undefined);
    setRuntimeValue(item, 'sellIn', undefined);

    update(item);

    expect(readRuntimeValue(item, 'quality')).toBeUndefined();
    expect(Number.isNaN(item.sellIn)).toBe(true);
  });
  it('does not increase backstage quality above fifty', () => {
    const nearLimit = new Item(BACKSTAGE_PASSES, 5, 49);
    const atLimit = new Item(BACKSTAGE_PASSES, 5, 50);

    update(nearLimit, atLimit);

    expect(nearLimit.quality).toBe(50);
    expect(atLimit.quality).toBe(50);
  });

  it('does not increase Aged Brie above fifty once expired', () => {
    const item = new Item(AGED_BRIE, 0, 49);

    update(item);

    expect(item.quality).toBe(50);
  });

  it('stops expired ordinary quality at zero', () => {
    const item = new Item('Elixir of the Mongoose', 0, 1);

    update(item);

    expect(item.quality).toBe(0);
  });

  it('keeps plain subtraction for ordinary items with a fractional quality', () => {
    const item = new Item('unknown', 2, 0.5);

    update(item);

    expect(item.quality).toBe(-0.5);
  });
});

describe('Gilded Rose input validation', () => {
  it('rejects a null list of items as soon as the shop is created', () => {
    expect(() => new GildedRose(null as unknown as Item[])).toThrow('GildedRose needs an array of items');
  });

  it('rejects a list of items that is not an array', () => {
    expect(() => new GildedRose('not an array' as unknown as Item[])).toThrow('GildedRose needs an array of items');
  });

  it('still defaults to an empty list when no items are given', () => {
    expect(new GildedRose().updateQuality()).toEqual([]);
  });
});

describe('Gilded Rose golden master', () => {
  it('matches the checked-in original behavior matrix', () => {
    const actual = createGoldenScenarios().map((scenario) => {
      const item = new Item(scenario.name, scenario.sellIn, scenario.quality);
      const dailyResults: Array<{ name: string; sellIn: number; quality: number }> = [];
      const gildedRose = new GildedRose([item]);

      for (let day = 0; day < DAYS_TO_SIMULATE; day += 1) {
        gildedRose.updateQuality();
        dailyResults.push({
          name: item.name,
          sellIn: item.sellIn,
          quality: item.quality,
        });
      }

      return { initial: scenario, dailyResults };
    });

    if (process.env.UPDATE_GOLDEN_MASTER === '1') {
      fs.writeFileSync(GOLDEN_MASTER_PATH, `${JSON.stringify(actual)}\n`);
    }

    const expected: unknown = JSON.parse(fs.readFileSync(GOLDEN_MASTER_PATH, 'utf8'));
    expect(actual).toEqual(expected);
  });
});

const DAYS_TO_SIMULATE = 3;

function update(...items: Item[]): void {
  new GildedRose(items).updateQuality();
}

function setRuntimeValue(target: object, key: string, value: unknown): void {
  Object.defineProperty(target, key, { configurable: true, writable: true, value });
}

function readRuntimeValue(target: object, key: string): unknown {
  const value: unknown = Reflect.get(target, key);
  return value;
}

function createGoldenScenarios(): Array<{ name: string; sellIn: number; quality: number }> {
  const names = [
    'Elixir of the Mongoose',
    AGED_BRIE,
    BACKSTAGE_PASSES,
    'Conjured Mana Cake',
  ];
  const sellInValues = Array.from({ length: 18 }, (_, index) => index - 2);
  const qualityValues = Array.from({ length: 51 }, (_, quality) => quality);
  const scenarios = names.flatMap((name) =>
    sellInValues.flatMap((sellIn) => qualityValues.map((quality) => ({ name, sellIn, quality }))),
  );
  const sulfurasScenarios = sellInValues.map((sellIn) => ({
    name: SULFURAS,
    sellIn,
    quality: 80,
  }));

  return [...scenarios, ...sulfurasScenarios];
}
