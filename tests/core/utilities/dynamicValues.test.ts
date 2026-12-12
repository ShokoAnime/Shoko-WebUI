import { describe, expect, it } from 'vitest';

import {
  createDefaultValue,
  findDuplicateIndexes,
  getUnusedKeyChoices,
  isReservedKey,
  moveEntry,
  moveItem,
  setSelectedOption,
} from '@/core/utilities/dynamicValues';

import type { UiElementType, UiSelectValueType } from '@/core/types/api/configuration';

const element = (fields: object) =>
  ({ DeniedValues: null, Default: null, IsNullable: false, ...fields }) as unknown as UiElementType;

describe('createDefaultValue', () => {
  it('uses the element default, as a copy', () => {
    const fallback = { A: 1 };
    const value = createDefaultValue(element({ Default: fallback, Kind: 'record' }), {});
    expect(value).toEqual({ A: 1 });
    expect(value).not.toBe(fallback);
  });

  it('builds scalars from their kind and bounds', () => {
    expect(createDefaultValue(element({ Kind: 'boolean' }), {})).toBe(false);
    expect(createDefaultValue(element({ Kind: 'string' }), {})).toBe('');
    expect(createDefaultValue(element({ Kind: 'integer', Maximum: null, Minimum: 3 }), {})).toBe(3);
    expect(createDefaultValue(element({ Kind: 'integer', Maximum: -2, Minimum: null }), {})).toBe(-2);
    expect(createDefaultValue(element({ Kind: 'float', Maximum: null, Minimum: null }), {})).toBe(0);
  });

  it('gives null for a nullable scalar', () => {
    expect(createDefaultValue(element({ IsNullable: true, Kind: 'integer', Maximum: null, Minimum: null }), {}))
      .toBeNull();
    expect(createDefaultValue(element({ IsNullable: true, Kind: 'string' }), {})).toBeNull();
  });

  it('picks the first enum member that is not denied', () => {
    const values = [{ Value: 'A' }, { Value: 'B' }];
    expect(createDefaultValue(element({ DeniedValues: ['A'], Kind: 'enum', Values: values }), {})).toBe('B');
  });

  it('builds a container from its members, recursively', () => {
    const container = element({
      Items: {
        Flag: element({ Kind: 'boolean' }),
        Inner: element({ Items: { Text: element({ Kind: 'string' }) }, Kind: 'section-container' }),
        Rows: element({ Kind: 'list' }),
      },
      Kind: 'section-container',
    });
    expect(createDefaultValue(container, {})).toEqual({ Flag: false, Inner: { Text: '' }, Rows: [] });
  });

  it('follows a reference and stops on a cycle', () => {
    const reference = element({ Kind: 'reference', Reference: 'Self' });
    expect(
      createDefaultValue(element({ Kind: 'reference', Reference: 'Flag' }), { Flag: element({ Kind: 'boolean' }) }),
    )
      .toBe(false);
    expect(createDefaultValue(reference, { Self: reference })).toBeNull();
  });
});

describe('moveItem', () => {
  it('moves an item up or down', () => {
    expect(moveItem(['a', 'b', 'c'], 1, -1)).toEqual(['b', 'a', 'c']);
    expect(moveItem(['a', 'b', 'c'], 1, 1)).toEqual(['a', 'c', 'b']);
  });

  it('returns the same array when it cannot move', () => {
    const items = ['a', 'b'];
    expect(moveItem(items, 0, -1)).toBe(items);
    expect(moveItem(items, 1, 1)).toBe(items);
    expect(moveItem(items, 5, -1)).toBe(items);
  });

  it('does not mutate the input', () => {
    const items = ['a', 'b'];
    moveItem(items, 0, 1);
    expect(items).toEqual(['a', 'b']);
  });
});

describe('moveEntry', () => {
  it('reorders keys and keeps values', () => {
    const moved = moveEntry({ A: 1, B: 2, C: 3 }, 'C', -2);
    expect(Object.keys(moved)).toEqual(['C', 'A', 'B']);
    expect(moved.C).toBe(3);
  });

  it('returns the same record for an unknown key or an edge', () => {
    const record = { A: 1, B: 2 };
    expect(moveEntry(record, 'Z', 1)).toBe(record);
    expect(moveEntry(record, 'A', -1)).toBe(record);
  });
});

describe('getUnusedKeyChoices', () => {
  const keyElement = element({
    DeniedValues: ['Fast'],
    Kind: 'enum',
    Values: [
      { Alias: [], AliasValues: [], Value: 'Slow' },
      { Alias: [], AliasValues: ['Mid'], Value: 'Balanced' },
      { Alias: [], AliasValues: [], Value: 'Fast' },
    ],
  });

  it('leaves out used and denied members, counting an alias key as used', () => {
    expect(getUnusedKeyChoices(keyElement, {}, {}).map(choice => choice.Value)).toEqual(['Slow', 'Balanced']);
    expect(getUnusedKeyChoices(keyElement, { Mid: 1 }, {}).map(choice => choice.Value)).toEqual(['Slow']);
  });

  it('offers nothing for a key that is not an enum', () => {
    expect(getUnusedKeyChoices(element({ Kind: 'string' }), {}, {})).toEqual([]);
  });
});

describe('setSelectedOption', () => {
  const option = (Label: string, IsSelected: boolean) => ({
    GroupID: null,
    IsDefault: false,
    IsDisabled: false,
    IsSelected,
    Label,
    Value: Label,
  });
  const value = (): UiSelectValueType => ({
    Groups: null,
    Options: [option('a', true), option('b', false), option('c', false)],
  });
  const selected = (next: UiSelectValueType) =>
    (next.Options ?? []).filter(item => item.IsSelected).map(item => item.Label);

  it('keeps exactly one selected for a single choice', () => {
    expect(selected(setSelectedOption(value(), 2, true, false))).toEqual(['c']);
  });

  it('toggles independently for a multiple choice', () => {
    const next = setSelectedOption(value(), 1, true, true);
    expect(selected(next)).toEqual(['a', 'b']);
    expect(selected(setSelectedOption(next, 0, false, true))).toEqual(['b']);
  });

  it('does not mutate the input', () => {
    const input = value();
    setSelectedOption(input, 1, true, false);
    expect(selected(input)).toEqual(['a']);
  });
});

describe('findDuplicateIndexes', () => {
  it('flags every repeat after the first, by value', () => {
    expect([...findDuplicateIndexes(['a', 'b', 'a', 'a', { x: 1 }, { x: 1 }])]).toEqual([2, 3, 5]);
  });

  it('is empty when all entries differ', () => {
    expect(findDuplicateIndexes(['a', 'b', 1, '1']).size).toBe(0);
  });
});

describe('isReservedKey', () => {
  it('refuses the keys that would not survive a save', () => {
    expect(['__proto__', 'constructor', 'prototype'].every(isReservedKey)).toBe(true);
    expect(isReservedKey('toString')).toBe(false);
  });
});
