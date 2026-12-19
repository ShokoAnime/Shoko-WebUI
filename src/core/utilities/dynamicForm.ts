import { applyPatch } from 'fast-json-patch';
import { isEqual, isPlainObject } from 'lodash';

import type {
  ConfigurationActionResultType,
  UiConditionType,
  UiElementType,
  UiElementVisibilityType,
  UiEnumValueType,
  UiOptionType,
  UiVisibilityStateType,
} from '@/core/types/api/configuration';
import type { Operation } from 'fast-json-patch';

// Paths below use the server's syntax: `Nested.Mode`, `Rows[2].Name`, `ModeByFolder["Anime"]`.

export const appendMemberPath = (base: string, member: string) => (base === '' ? member : `${base}.${member}`);

export const appendIndexPath = (base: string, index: number) => `${base}[${index}]`;

export const appendKeyPath = (base: string, key: string) => `${base}[${JSON.stringify(key)}]`;

/** Conditions can only descend through objects, never through a list index. */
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

/** An operator we do not know counts as unmet, as the server asks. */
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

export const resolveVisibilityState = (visibility: UiElementVisibilityType, scope: unknown): UiVisibilityStateType => {
  const { Default, Toggle } = visibility;
  if (Toggle && isConditionMet(Toggle, scope)) return Toggle.Visibility;
  return Default;
};

export const isElementDisabled = (visibility: UiElementVisibilityType, scope: unknown) =>
  visibility.Disable !== null && isConditionMet(visibility.Disable, scope);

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

export const getRowText = (row: unknown, path: string | null) => {
  if (!path) return undefined;
  const value = getRelativeValue(row, path);
  return typeof value === 'string' && value !== '' ? value : undefined;
};

export const applyResultPatch = <T>(draft: T, operations: Operation[] | null): T => {
  if (!operations || operations.length === 0) return draft;
  try {
    return applyPatch(draft, operations, true, false).newDocument;
  } catch (error) {
    console.warn('Could not apply the configuration patch', error);
    return draft;
  }
};

export const mergeValidationErrors = (
  existing: Record<string, string[]>,
  result: Pick<ConfigurationActionResultType, 'KeepExistingValidationErrors' | 'ValidationErrors'>,
): Record<string, string[]> => {
  const incoming = result.ValidationErrors ?? {};
  return result.KeepExistingValidationErrors ? { ...existing, ...incoming } : incoming;
};

export const isElementShown = (visibility: UiElementVisibilityType, scope: unknown, showAdvanced: boolean) =>
  resolveVisibilityState(visibility, scope) !== 'hidden' && (showAdvanced || !visibility.Advanced);

export type UiViewOptionsType = {
  showAdvanced: boolean;
  /** Members of the root that the host leaves out. */
  hiddenMembers?: string[];
  hideCodeEditors?: boolean;
  hideReadOnly?: boolean;
};

/** Whether a resolved element is drawn at all, given its conditions and what the host leaves out. */
export const isElementRendered = (element: UiElementType, scope: unknown, view: UiViewOptionsType) =>
  isElementShown(element.Visibility, scope, view.showAdvanced)
  && !(view.hideReadOnly && resolveVisibilityState(element.Visibility, scope) === 'read-only')
  && !(view.hideCodeEditors && element.Kind === 'code-editor');

export const hasAdvancedElement = (node: unknown): boolean => {
  if (Array.isArray(node)) return node.some(hasAdvancedElement);
  if (!isPlainObject(node)) return false;
  const record = node as Record<string, unknown>;
  const visibility = record.Visibility;
  if (isPlainObject(visibility) && (visibility as { Advanced?: unknown }).Advanced === true) return true;
  return Object.values(record).some(hasAdvancedElement);
};

export const findEnumMember = (members: UiEnumValueType[], value: unknown) => (typeof value === 'string'
  ? members.find(member => member.Value === value || member.AliasValues.includes(value) || member.Alias.includes(value))
  : undefined);

const isDeniedMember = (member: UiEnumValueType, deniedValues: unknown[]) =>
  deniedValues.some(denied =>
    isEqual(denied, member.Value) || (typeof denied === 'string' && member.AliasValues.includes(denied))
  );

export const getEnumChoices = (members: UiEnumValueType[], deniedValues: unknown[] | null, selected?: string) =>
  members.filter(member => member.Value === selected || !isDeniedMember(member, deniedValues ?? []));

export const getOptionText = (value: unknown) => (typeof value === 'string' ? value : JSON.stringify(value));

type EnumCheckboxChoice = { title: string, value: unknown };

const isSameEnumValue = (members: UiEnumValueType[], left: unknown, right: unknown) => {
  if (getOptionText(left) === getOptionText(right)) return true;
  const member = findEnumMember(members, left);
  return member !== undefined && member === findEnumMember(members, right);
};

/** Stored values that are not offered, or are denied, are listed too: otherwise they could never be cleared. */
export const getEnumCheckboxChoices = (
  members: UiEnumValueType[],
  deniedValues: unknown[] | null,
  options: UiOptionType[] | undefined,
  items: unknown[],
) => {
  const offered: EnumCheckboxChoice[] = options
    ? options.map(option => ({ title: option.Label, value: option.Value }))
    : getEnumChoices(members, deniedValues).map(member => ({ title: member.Title, value: member.Value }));
  const unlisted = items
    .filter(item => !offered.some(choice => isSameEnumValue(members, choice.value, item)))
    .map(item => ({ title: findEnumMember(members, item)?.Title ?? getOptionText(item), value: item }));

  return [...offered, ...unlisted].map(choice => ({
    ...choice,
    isChecked: items.some(item => isSameEnumValue(members, choice.value, item)),
  }));
};

export const toggleEnumValue = (members: UiEnumValueType[], items: unknown[], value: unknown, checked: boolean) => {
  const others = items.filter(item => !isSameEnumValue(members, value, item));
  if (!checked) return others;
  return others.length === items.length ? [...items, value] : items;
};

/** `undefined` while the text is not a number yet, such as a lone `-`. */
export const parseNumberText = (text: string, isFloat: boolean) => {
  const parsed = text.trim() === '' ? Number.NaN : Number(text);
  if (!Number.isFinite(parsed)) return undefined;
  return isFloat ? parsed : Math.trunc(parsed);
};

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
        // A backslash escapes whatever follows it, another backslash included.
        while (end < path.length && path[end] !== '"') end += path[end] === '\\' ? 2 : 1;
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

const getChildElement = (
  parent: UiElementType,
  segment: number | string,
  definitions: Record<string, UiElementType>,
) => {
  let child: UiElementType | undefined;
  if (parent.Kind === 'section-container') child = parent.Items[String(segment)];
  else if (parent.Kind === 'list' || parent.Kind === 'record') child = parent.Item;
  return child && resolveReference(child, definitions);
};

export const getElementAtPath = (
  root: UiElementType,
  definitions: Record<string, UiElementType>,
  path: string,
): UiElementType | undefined => {
  let current = resolveReference(root, definitions);
  for (const segment of parseServerPath(path)) {
    if (!current) return undefined;
    current = getChildElement(current, segment, definitions);
  }
  return current;
};

const isPathShown = (
  root: UiElementType,
  definitions: Record<string, UiElementType>,
  path: string,
  draft: unknown,
  view: UiViewOptionsType,
) => {
  let element = resolveReference(root, definitions);
  let value = draft;
  // List rows and record entries read their conditions from the object that holds the list or record.
  let scope = draft;
  const segments = parseServerPath(path);
  if (view.hiddenMembers?.includes(String(segments[0]))) return false;
  for (const segment of segments) {
    if (element?.Kind === 'section-container') scope = value;
    element = element && getChildElement(element, segment, definitions);
    if (!element || !isElementRendered(element, scope, view)) return false;
    value = (value as Record<string, unknown> | undefined)?.[segment];
  }
  return true;
};

/** Errors no field can show: they name none, or one that is not drawn. */
export const getFormLevelErrors = (
  errors: Record<string, string[]>,
  root: UiElementType,
  definitions: Record<string, UiElementType>,
  draft: unknown,
  view: UiViewOptionsType,
) =>
  Object.fromEntries(
    Object.entries(errors).filter(([path]) => {
      const element = getElementAtPath(root, definitions, path);
      if (!element || element.Kind === 'section-container') return true;
      return !isPathShown(root, definitions, path, draft, view);
    }),
  );

// The server lists a list's choices under the list itself, not under one of its rows.
export const getOptionsPath = (path: string) => path.replace(/\[\d+\]$/, '');

export const findOptionIndex = (options: UiOptionType[], value: unknown) => {
  const text = getOptionText(value);
  return options.findIndex(option => isEqual(option.Value, value) || getOptionText(option.Value) === text);
};

export const findOption = (options: UiOptionType[], value: unknown) => options[findOptionIndex(options, value)];

export const getRefusalFieldErrors = (data: unknown) => {
  const errors = (data as { errors?: unknown } | null | undefined)?.errors;
  return isPlainObject(errors) ? (errors as Record<string, string[]>) : null;
};

export const getRefusalMessages = (data: unknown): string[] => {
  if (typeof data === 'string') return data === '' ? [] : [data];
  const errors = (data as { errors?: Record<string, unknown> } | null | undefined)?.errors;
  if (!isPlainObject(errors)) return [];
  return Object.values(errors!).flatMap(messages => (Array.isArray(messages) ? messages.map(String) : []));
};

const pluralize = (count: number, singular: string, plural = `${singular}s`) => (count === 1 ? singular : plural);

// The server relays the schema validator's own keywords, so the wording comes from the element's constraints.
export const describeValidationMessage = (message: string, element: UiElementType | undefined) => {
  const limits = element as
    | Partial<Record<'MaxItems' | 'MaxLength' | 'Maximum' | 'MinItems' | 'MinLength' | 'Minimum', number | null>>
    | undefined;
  switch (message) {
    case 'Property Required':
      return 'This field is required.';
    case 'String Too Short':
      return typeof limits?.MinLength === 'number'
        ? `Must be at least ${limits.MinLength} ${pluralize(limits.MinLength, 'character')}.`
        : 'Too short.';
    case 'String Too Long':
      return typeof limits?.MaxLength === 'number'
        ? `Must be at most ${limits.MaxLength} ${pluralize(limits.MaxLength, 'character')}.`
        : 'Too long.';
    case 'Number Too Small':
      return limits?.Minimum === null || limits?.Minimum === undefined
        ? 'Too small.'
        : `Must be at least ${limits.Minimum}.`;
    case 'Number Too Big':
      return limits?.Maximum === null || limits?.Maximum === undefined
        ? 'Too big.'
        : `Must be at most ${limits.Maximum}.`;
    case 'Too Few Items':
      return typeof limits?.MinItems === 'number'
        ? `Needs at least ${limits.MinItems} ${pluralize(limits.MinItems, 'entry', 'entries')}.`
        : 'Needs more entries.';
    case 'Too Many Items':
      return typeof limits?.MaxItems === 'number'
        ? `Allows at most ${limits.MaxItems} ${pluralize(limits.MaxItems, 'entry', 'entries')}.`
        : 'Has too many entries.';
    case 'Array Item Not Unique':
      return 'Entries must be unique.';
    case 'Not In Enumeration':
      return 'Choose one of the listed values.';
    case 'Pattern Mismatch':
      return 'Does not match the expected format.';
    default:
      return message;
  }
};

export const describeValidationErrors = (
  errors: Record<string, string[]>,
  root: UiElementType,
  definitions: Record<string, UiElementType>,
) =>
  Object.fromEntries(
    Object.entries(errors).map(([path, messages]) => {
      const element = getElementAtPath(root, definitions, path);
      return [path, messages.map(message => describeValidationMessage(message, element))];
    }),
  );
