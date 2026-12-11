import { produce } from 'immer';

import { findEnumMember, resolveReference } from '@/core/utilities/dynamicForm';

import type { UiElementType, UiSelectValueType } from '@/core/types/api/configuration';

export const createDefaultValue = (
  element: UiElementType,
  definitions: Record<string, UiElementType>,
  depth = 0,
): unknown => {
  const resolved = resolveReference(element, definitions);
  if (!resolved || depth > 8) return null;
  if (resolved.Default !== null && resolved.Default !== undefined) return structuredClone(resolved.Default);

  switch (resolved.Kind) {
    case 'boolean':
      return false;
    case 'integer':
    case 'float': {
      if (resolved.IsNullable) return null;
      const { Maximum: max, Minimum: min } = resolved;
      return Math.min(Math.max(0, min ?? 0), max ?? Number.POSITIVE_INFINITY);
    }
    case 'string':
    case 'text-area':
    case 'password':
    case 'code-editor':
      return resolved.IsNullable ? null : '';
    case 'enum':
      return resolved.IsNullable
        ? null
        : (resolved.Values.find(member => !(resolved.DeniedValues ?? []).includes(member.Value))?.Value ?? null);
    case 'list':
      return [];
    case 'record':
      return {};
    case 'select':
      return { Groups: null, Options: null } satisfies UiSelectValueType;
    case 'section-container':
      return Object.fromEntries(
        Object.entries(resolved.Items).map((
          [key, member],
        ) => [key, createDefaultValue(member, definitions, depth + 1)]),
      );
    default:
      return null;
  }
};

export const moveItem = <T>(items: T[], index: number, offset: number) => {
  const target = index + offset;
  if (index < 0 || index >= items.length || target < 0 || target >= items.length) return items;
  const next = [...items];
  next.splice(target, 0, ...next.splice(index, 1));
  return next;
};

export const moveEntry = <T>(record: Record<string, T>, key: string, offset: number) => {
  const keys = Object.keys(record);
  const moved = moveItem(keys, keys.indexOf(key), offset);
  if (moved === keys) return record;
  return Object.fromEntries(moved.map(entry => [entry, record[entry]]));
};

// axios leaves these out of request bodies, so an entry under one would be lost on save.
const reservedKeys = ['__proto__', 'constructor', 'prototype'];

export const isReservedKey = (key: string) => reservedKeys.includes(key);

export const getUnusedKeyChoices = (
  keyElement: UiElementType,
  record: Record<string, unknown>,
  definitions: Record<string, UiElementType>,
) => {
  const resolved = resolveReference(keyElement, definitions);
  if (resolved?.Kind !== 'enum') return [];
  const used = Object.keys(record).map(key => findEnumMember(resolved.Values, key)?.Value ?? key);
  const denied = resolved.DeniedValues ?? [];
  return resolved.Values.filter(member => !used.includes(member.Value) && !denied.includes(member.Value));
};

export const setSelectedOption = (value: UiSelectValueType, index: number, selected: boolean, multiple: boolean) =>
  produce(value, (draftValue) => {
    for (const [position, option] of (draftValue.Options ?? []).entries()) {
      if (position === index) option.IsSelected = selected;
      else if (!multiple) option.IsSelected = false;
    }
  });

export const findDuplicateIndexes = (items: unknown[]) => {
  const seen = new Set<string>();
  const duplicates = new Set<number>();
  for (const [index, item] of items.entries()) {
    const key = JSON.stringify(item);
    if (seen.has(key)) duplicates.add(index);
    else seen.add(key);
  }
  return duplicates;
};
