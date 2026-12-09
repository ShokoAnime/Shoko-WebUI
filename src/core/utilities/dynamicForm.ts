import { applyPatch } from 'fast-json-patch';
import { isEqual, isPlainObject } from 'lodash';

import type {
  ConfigurationActionResultType,
  UiConditionType,
  UiElementType,
  UiElementVisibilityType,
  UiEnumValueType,
  UiVisibilityStateType,
} from '@/core/types/api/configuration';
import type { Operation } from 'fast-json-patch';

// Paths below use the server's syntax: `Nested.Mode`, `Rows[2].Name`, `ModeByFolder["Anime"]`.

export const appendMemberPath = (base: string, member: string) => (base === '' ? member : `${base}.${member}`);

export const appendIndexPath = (base: string, index: number) => `${base}[${index}]`;

export const appendKeyPath = (base: string, key: string) => `${base}[${JSON.stringify(key)}]`;

/** Reads a dotted path relative to `scope`. It only descends through objects, never through an index. */
export const getRelativeValue = (scope: unknown, path: string): unknown => {
  let current = scope;
  for (const segment of path.split('.')) {
    if (segment === '' || !isPlainObject(current)) return undefined;
    current = (current as Record<string, unknown>)[segment];
  }
  return current;
};

const isEmptyValue = (value: unknown) =>
  value === null
  || value === undefined
  || value === ''
  || (Array.isArray(value) && value.length === 0)
  || (isPlainObject(value) && Object.keys(value).length === 0);

const containsValue = (actual: unknown, wanted: unknown) => {
  if (typeof actual === 'string') return typeof wanted === 'string' && actual.includes(wanted);
  if (Array.isArray(actual)) return actual.some(entry => isEqual(entry, wanted));
  return false;
};

const compareNumbers = (actual: unknown, wanted: unknown, test: (left: number, right: number) => boolean) =>
  typeof actual === 'number' && typeof wanted === 'number' && test(actual, wanted);

/** Evaluates a condition against the draft object its element sits in. An operator we do not know is unmet. */
export const isConditionMet = (condition: UiConditionType, scope: unknown): boolean => {
  const actual = getRelativeValue(scope, condition.Path);
  const values = condition.Values ?? [];

  switch (condition.Operator) {
    case 'equals':
      return isEqual(actual, condition.Value);
    case 'not-equals':
      return !isEqual(actual, condition.Value);
    case 'is-empty':
      return isEmptyValue(actual);
    case 'is-not-empty':
      return !isEmptyValue(actual);
    case 'in':
      return values.some(entry => isEqual(actual, entry));
    case 'not-in':
      return !values.some(entry => isEqual(actual, entry));
    case 'greater-than':
      return compareNumbers(actual, condition.Value, (left, right) => left > right);
    case 'less-than':
      return compareNumbers(actual, condition.Value, (left, right) => left < right);
    case 'contains':
      return containsValue(actual, condition.Value);
    default:
      return false;
  }
};

/** The state an element shows in: the toggle's state while its condition holds, else the default. */
export const resolveVisibilityState = (visibility: UiElementVisibilityType, scope: unknown): UiVisibilityStateType => {
  const { Default, Toggle } = visibility;
  if (Toggle && isConditionMet(Toggle, scope)) return Toggle.Visibility;
  return Default;
};

export const isElementDisabled = (visibility: UiElementVisibilityType, scope: unknown) =>
  visibility.Disable !== null && isConditionMet(visibility.Disable, scope);

/** Follows `reference` elements into the definition's own table. A missing or cyclic target gives `undefined`. */
export const resolveReference = (
  element: UiElementType,
  definitions: Record<string, UiElementType>,
): UiElementType | undefined => {
  let current: UiElementType | undefined = element;
  const seen = new Set<string>();
  while (current?.Kind === 'reference') {
    if (seen.has(current.Reference)) return undefined;
    seen.add(current.Reference);
    current = definitions[current.Reference];
  }
  return current;
};

/** The text a list or record row labels itself with, read from the row's own value. */
export const getRowText = (row: unknown, path: string | null) => {
  if (!path) return undefined;
  const value = getRelativeValue(row, path);
  return typeof value === 'string' && value !== '' ? value : undefined;
};

/** Applies a live-edit or action patch to the posted draft. A patch that does not apply leaves the draft alone. */
export const applyResultPatch = <T>(draft: T, operations: Operation[] | null): T => {
  if (!operations || operations.length === 0) return draft;
  try {
    return applyPatch(draft, operations, true, false).newDocument;
  } catch (error) {
    console.warn('Could not apply the configuration patch', error);
    return draft;
  }
};

/** What the form shows after a result: its own errors, plus the ones already showing when it asks to keep them. */
export const mergeValidationErrors = (
  existing: Record<string, string[]>,
  result: Pick<ConfigurationActionResultType, 'KeepExistingValidationErrors' | 'ValidationErrors'>,
): Record<string, string[]> => {
  const incoming = result.ValidationErrors ?? {};
  return result.KeepExistingValidationErrors ? { ...existing, ...incoming } : incoming;
};

/** Whether an element shows at all: not hidden by its state, and not advanced while advanced ones are folded away. */
export const isElementShown = (visibility: UiElementVisibilityType, scope: unknown, showAdvanced: boolean) =>
  resolveVisibilityState(visibility, scope) !== 'hidden' && (showAdvanced || !visibility.Advanced);

/** Whether anything below `node` is marked advanced, so the form only offers the toggle when it would do something. */
export const hasAdvancedElement = (node: unknown): boolean => {
  if (Array.isArray(node)) return node.some(hasAdvancedElement);
  if (!isPlainObject(node)) return false;
  const record = node as Record<string, unknown>;
  const visibility = record.Visibility;
  if (isPlainObject(visibility) && (visibility as { Advanced?: unknown }).Advanced === true) return true;
  return Object.values(record).some(hasAdvancedElement);
};

/** The member an enum value stands for, by its wire value or by an alias it is also known by. */
export const findEnumMember = (members: UiEnumValueType[], value: unknown) => (typeof value === 'string'
  ? members.find(member => member.Value === value || member.AliasValues.includes(value) || member.Alias.includes(value))
  : undefined);

const isDeniedMember = (member: UiEnumValueType, deniedValues: unknown[]) =>
  deniedValues.some(denied =>
    isEqual(denied, member.Value) || (typeof denied === 'string' && member.AliasValues.includes(denied))
  );

/** The members to offer: denied ones are left out, unless one of them is what is selected now. */
export const getEnumChoices = (members: UiEnumValueType[], deniedValues: unknown[] | null, selected?: string) =>
  members.filter(member => member.Value === selected || !isDeniedMember(member, deniedValues ?? []));

/** Splits a server path (`Rows[2].Name`, `Map["a.b"].Value`) into member names, indexes and record keys. */
export const parseServerPath = (path: string): (number | string)[] => {
  const segments: (number | string)[] = [];
  let index = 0;
  while (index < path.length) {
    const char = path[index];
    if (char === '.') {
      index += 1;
    } else if (char === '[') {
      const isQuoted = path[index + 1] === '"';
      let end = index + 1;
      if (isQuoted) {
        end += 1;
        while (end < path.length && !(path[end] === '"' && path[end - 1] !== '\\')) end += 1;
        end += 1;
      } else {
        while (end < path.length && path[end] !== ']') end += 1;
      }
      const raw = path.slice(index + 1, end);
      segments.push(isQuoted ? (JSON.parse(raw) as string) : Number(raw));
      index = end + 1;
    } else {
      let end = index;
      while (end < path.length && path[end] !== '.' && path[end] !== '[') end += 1;
      segments.push(path.slice(index, end));
      index = end;
    }
  }
  return segments;
};

/** The element a server path points at, found by walking the definition. `undefined` when no element is there. */
export const getElementAtPath = (
  root: UiElementType,
  definitions: Record<string, UiElementType>,
  path: string,
): UiElementType | undefined => {
  let current = resolveReference(root, definitions);
  for (const segment of parseServerPath(path)) {
    if (!current) return undefined;
    if (current.Kind === 'section-container') current = current.Items[String(segment)];
    else if (current.Kind === 'list' || current.Kind === 'record') current = current.Item;
    else return undefined;
    current = current && resolveReference(current, definitions);
  }
  return current;
};

/** The errors no field shows: their path leads to nothing, or to a section that has no place of its own for them. */
export const getFormLevelErrors = (
  errors: Record<string, string[]>,
  root: UiElementType,
  definitions: Record<string, UiElementType>,
) =>
  Object.fromEntries(
    Object.entries(errors).filter(([path]) => {
      const element = getElementAtPath(root, definitions, path);
      return !element || element.Kind === 'section-container';
    }),
  );
