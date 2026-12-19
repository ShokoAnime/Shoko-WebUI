import { describe, expect, it, vi } from 'vitest';

import {
  appendIndexPath,
  appendKeyPath,
  appendMemberPath,
  applyResultPatch,
  describeValidationErrors,
  describeValidationMessage,
  findEnumMember,
  findOption,
  getElementAtPath,
  getEnumCheckboxChoices,
  getEnumChoices,
  getFormLevelErrors,
  getOptionsPath,
  getRefusalFieldErrors,
  getRefusalMessages,
  getRelativeValue,
  getRowText,
  hasAdvancedElement,
  isConditionMet,
  isElementDisabled,
  isElementShown,
  mergeValidationErrors,
  parseNumberText,
  parseServerPath,
  resolveReference,
  resolveVisibilityState,
  toggleEnumValue,
} from '@/core/utilities/dynamicForm';

import type { UiConditionOperatorType, UiConditionType, UiElementType } from '@/core/types/api/configuration';

const condition = (
  Operator: UiConditionOperatorType,
  Path: string,
  extra: Partial<UiConditionType> = {},
): UiConditionType => ({ Operator, Path, Value: null, Values: null, ...extra });

describe('path building', () => {
  it('joins members, indexes and keys in the server syntax', () => {
    expect(appendMemberPath('', 'Nested')).toBe('Nested');
    expect(appendMemberPath('Nested', 'Mode')).toBe('Nested.Mode');
    expect(appendIndexPath('Rows', 2)).toBe('Rows[2]');
    expect(appendMemberPath(appendIndexPath('Rows', 2), 'Name')).toBe('Rows[2].Name');
    expect(appendKeyPath('ModeByFolder', 'Anime')).toBe('ModeByFolder["Anime"]');
  });

  it('escapes quotes in a record key', () => {
    expect(appendKeyPath('Map', 'a"b')).toBe('Map["a\\"b"]');
  });
});

describe('parseServerPath with escaped keys', () => {
  it('reads a key that ends in a backslash', () => {
    expect(parseServerPath(appendMemberPath(appendKeyPath('Map', 'C:\\Anime\\'), 'Name'))).toEqual([
      'Map',
      'C:\\Anime\\',
      'Name',
    ]);
  });
});

describe('getRelativeValue', () => {
  const scope = { Nested: { Mode: 'Slow' }, Rows: [{ Name: 'x' }], Name: 'top' };

  it('descends through objects', () => {
    expect(getRelativeValue(scope, 'Name')).toBe('top');
    expect(getRelativeValue(scope, 'Nested.Mode')).toBe('Slow');
  });

  it('gives undefined for a missing member or a non-object', () => {
    expect(getRelativeValue(scope, 'Missing.Deeper')).toBeUndefined();
    expect(getRelativeValue(scope, 'Name.Length')).toBeUndefined();
    expect(getRelativeValue(undefined, 'Name')).toBeUndefined();
  });

  it('never reads through a list index', () => {
    expect(getRelativeValue(scope, 'Rows.0.Name')).toBeUndefined();
    expect(getRelativeValue(scope, 'Rows[0].Name')).toBeUndefined();
  });

  it('rejects an empty segment', () => {
    expect(getRelativeValue(scope, '')).toBeUndefined();
    expect(getRelativeValue(scope, 'Nested.')).toBeUndefined();
  });
});

describe('isConditionMet', () => {
  const scope = { Count: 5, Empty: '', Kind: 'a', List: ['x', 'y'], Nested: { On: true }, Text: 'hello', Zero: 0 };

  it('equals and not-equals compare by value', () => {
    expect(isConditionMet(condition('equals', 'Kind', { Value: 'a' }), scope)).toBe(true);
    expect(isConditionMet(condition('equals', 'Kind', { Value: 'b' }), scope)).toBe(false);
    expect(isConditionMet(condition('equals', 'Nested.On', { Value: true }), scope)).toBe(true);
    expect(isConditionMet(condition('not-equals', 'Kind', { Value: 'b' }), scope)).toBe(true);
    expect(isConditionMet(condition('not-equals', 'Kind', { Value: 'a' }), scope)).toBe(false);
  });

  it('treats null, an empty string and an empty collection as empty, but not zero or false', () => {
    expect(isConditionMet(condition('is-empty', 'Empty'), scope)).toBe(true);
    expect(isConditionMet(condition('is-empty', 'Missing'), scope)).toBe(true);
    expect(isConditionMet(condition('is-empty', 'Zero'), scope)).toBe(false);
    expect(isConditionMet(condition('is-empty', 'List'), { List: [] })).toBe(true);
    expect(isConditionMet(condition('is-not-empty', 'List'), scope)).toBe(true);
    expect(isConditionMet(condition('is-not-empty', 'Empty'), scope)).toBe(false);
    expect(isConditionMet(condition('is-not-empty', 'Zero'), scope)).toBe(true);
  });

  it('in and not-in use the values list', () => {
    expect(isConditionMet(condition('in', 'Kind', { Values: ['a', 'b'] }), scope)).toBe(true);
    expect(isConditionMet(condition('in', 'Kind', { Values: ['c'] }), scope)).toBe(false);
    expect(isConditionMet(condition('not-in', 'Kind', { Values: ['c'] }), scope)).toBe(true);
    expect(isConditionMet(condition('not-in', 'Kind', { Values: ['a'] }), scope)).toBe(false);
  });

  it('greater-than and less-than only compare numbers', () => {
    expect(isConditionMet(condition('greater-than', 'Count', { Value: 4 }), scope)).toBe(true);
    expect(isConditionMet(condition('greater-than', 'Count', { Value: 5 }), scope)).toBe(false);
    expect(isConditionMet(condition('less-than', 'Count', { Value: 6 }), scope)).toBe(true);
    expect(isConditionMet(condition('greater-than', 'Text', { Value: 1 }), scope)).toBe(false);
    expect(isConditionMet(condition('less-than', 'Count', { Value: '9' }), scope)).toBe(false);
  });

  it('contains checks a substring or a list entry', () => {
    expect(isConditionMet(condition('contains', 'Text', { Value: 'ell' }), scope)).toBe(true);
    expect(isConditionMet(condition('contains', 'Text', { Value: 'z' }), scope)).toBe(false);
    expect(isConditionMet(condition('contains', 'List', { Value: 'y' }), scope)).toBe(true);
    expect(isConditionMet(condition('contains', 'List', { Value: 'z' }), scope)).toBe(false);
    expect(isConditionMet(condition('contains', 'Count', { Value: 5 }), scope)).toBe(false);
  });

  it('treats an operator it does not know as unmet', () => {
    const unknown = condition('matches-regex' as UiConditionOperatorType, 'Kind', { Value: 'a' });
    expect(isConditionMet(unknown, scope)).toBe(false);
  });
});

describe('visibility', () => {
  const visibility = (overrides: object = {}) => ({
    Advanced: false,
    Default: 'hidden' as const,
    Disable: null,
    Toggle: null,
    ...overrides,
  });

  it('uses the default until the toggle holds, then the toggle state', () => {
    const toggle = { ...condition('equals', 'Enabled', { Value: true }), Visibility: 'read-only' as const };
    expect(resolveVisibilityState(visibility({ Toggle: toggle }), { Enabled: false })).toBe('hidden');
    expect(resolveVisibilityState(visibility({ Toggle: toggle }), { Enabled: true })).toBe('read-only');
    expect(resolveVisibilityState(visibility(), { Enabled: true })).toBe('hidden');
  });

  it('disables only while the disable condition holds', () => {
    const disable = condition('is-empty', 'Name');
    expect(isElementDisabled(visibility({ Disable: disable }), { Name: '' })).toBe(true);
    expect(isElementDisabled(visibility({ Disable: disable }), { Name: 'x' })).toBe(false);
    expect(isElementDisabled(visibility(), { Name: '' })).toBe(false);
  });
});

describe('resolveReference', () => {
  const leaf = { Kind: 'boolean', Label: 'Leaf' } as unknown as UiElementType;
  const reference = (target: string) => ({ Kind: 'reference', Reference: target }) as unknown as UiElementType;

  it('returns a non-reference element as it is', () => {
    expect(resolveReference(leaf, {})).toBe(leaf);
  });

  it('follows a reference into the table, including a chain', () => {
    expect(resolveReference(reference('A'), { A: leaf })).toBe(leaf);
    expect(resolveReference(reference('A'), { A: reference('B'), B: leaf })).toBe(leaf);
  });

  it('gives undefined for a missing target or a cycle', () => {
    expect(resolveReference(reference('Nope'), {})).toBeUndefined();
    expect(resolveReference(reference('A'), { A: reference('B'), B: reference('A') })).toBeUndefined();
  });
});

describe('getRowText', () => {
  it('reads the title path from the row value', () => {
    expect(getRowText({ Title: { Title: 'Row' } }, 'Title.Title')).toBe('Row');
  });

  it('gives undefined without a path, a text value or a non-empty text', () => {
    expect(getRowText({ Title: 'x' }, null)).toBeUndefined();
    expect(getRowText({ Title: 3 }, 'Title')).toBeUndefined();
    expect(getRowText({ Title: '' }, 'Title')).toBeUndefined();
  });
});

describe('applyResultPatch', () => {
  it('applies operations without mutating the draft', () => {
    const draft = { LastEvent: '', Mirror: 'hello', Nested: { Echo: '' } };
    const next = applyResultPatch(draft, [
      { op: 'replace', path: '/Mirror', value: 'olleh' },
      { op: 'replace', path: '/Nested/Echo', value: 'x' },
    ]);
    expect(next).toEqual({ LastEvent: '', Mirror: 'olleh', Nested: { Echo: 'x' } });
    expect(draft.Mirror).toBe('hello');
    expect(draft.Nested.Echo).toBe('');
  });

  it('expresses a removal', () => {
    expect(applyResultPatch({ A: 1, B: 2 }, [{ op: 'remove', path: '/B' }])).toEqual({ A: 1 });
  });

  it('treats null and empty as no patch and returns the same draft', () => {
    const draft = { A: 1 };
    expect(applyResultPatch(draft, null)).toBe(draft);
    expect(applyResultPatch(draft, [])).toBe(draft);
  });

  it('leaves the draft alone when a patch does not apply', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const draft = { A: 1 };
    expect(applyResultPatch(draft, [{ op: 'replace', path: '/Missing/Deeper', value: 1 }])).toBe(draft);
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });
});

describe('mergeValidationErrors', () => {
  const existing = { Name: ['old'], Other: ['kept?'] };

  it('replaces the errors by default', () => {
    const result = { KeepExistingValidationErrors: false, ValidationErrors: { Name: ['new'] } };
    expect(mergeValidationErrors(existing, result)).toEqual({ Name: ['new'] });
  });

  it('clears the errors when the result has none and does not ask to keep them', () => {
    expect(mergeValidationErrors(existing, { KeepExistingValidationErrors: false, ValidationErrors: null })).toEqual(
      {},
    );
  });

  it('keeps the existing errors, the result winning by key, when asked', () => {
    const result = { KeepExistingValidationErrors: true, ValidationErrors: { Name: ['new'], Extra: ['e'] } };
    expect(mergeValidationErrors(existing, result)).toEqual({ Name: ['new'], Other: ['kept?'], Extra: ['e'] });
    expect(mergeValidationErrors(existing, { KeepExistingValidationErrors: true, ValidationErrors: null })).toEqual(
      existing,
    );
  });
});

describe('isElementShown', () => {
  const visibility = (Default: 'hidden' | 'read-only' | 'visible', Advanced = false) => ({
    Advanced,
    Default,
    Disable: null,
    Toggle: null,
  });

  it('hides a hidden element and shows a read-only one', () => {
    expect(isElementShown(visibility('hidden'), {}, true)).toBe(false);
    expect(isElementShown(visibility('read-only'), {}, false)).toBe(true);
  });

  it('folds advanced elements away until they are asked for', () => {
    expect(isElementShown(visibility('visible', true), {}, false)).toBe(false);
    expect(isElementShown(visibility('visible', true), {}, true)).toBe(true);
    expect(isElementShown(visibility('hidden', true), {}, true)).toBe(false);
  });
});

describe('hasAdvancedElement', () => {
  it('finds an advanced element at any depth', () => {
    const tree = {
      Items: { A: { Visibility: { Advanced: false } }, B: { Items: [{ Visibility: { Advanced: true } }] } },
    };
    expect(hasAdvancedElement(tree)).toBe(true);
  });

  it('is false when nothing is advanced', () => {
    expect(hasAdvancedElement({ Items: { A: { Visibility: { Advanced: false } } } })).toBe(false);
    expect(hasAdvancedElement(null)).toBe(false);
  });
});

describe('enum helpers', () => {
  const member = (Value: string, extra: object = {}) => ({
    Alias: [],
    AliasValues: [],
    Description: null,
    Title: Value,
    Value,
    ...extra,
  });
  const members = [member('Slow'), member('Balanced', { Alias: ['Middle'], AliasValues: ['Mid'] }), member('Fast')];

  it('finds a member by wire value, alias or alias value', () => {
    expect(findEnumMember(members, 'Fast')?.Value).toBe('Fast');
    expect(findEnumMember(members, 'Middle')?.Value).toBe('Balanced');
    expect(findEnumMember(members, 'Mid')?.Value).toBe('Balanced');
  });

  it('finds nothing for an unknown or non-text value', () => {
    expect(findEnumMember(members, 'Nope')).toBeUndefined();
    expect(findEnumMember(members, null)).toBeUndefined();
    expect(findEnumMember(members, 3)).toBeUndefined();
  });

  it('offers every member when nothing is denied', () => {
    expect(getEnumChoices(members, null).map(item => item.Value)).toEqual(['Slow', 'Balanced', 'Fast']);
  });

  it('leaves denied members out, matching an alias value too', () => {
    expect(getEnumChoices(members, ['Fast', 'Mid']).map(item => item.Value)).toEqual(['Slow']);
  });

  it('keeps a denied member that is the current selection', () => {
    expect(getEnumChoices(members, ['Fast'], 'Fast').map(item => item.Value)).toEqual(['Slow', 'Balanced', 'Fast']);
  });
});

describe('parseServerPath', () => {
  it('splits members, indexes and quoted keys', () => {
    expect(parseServerPath('Options.Tint')).toEqual(['Options', 'Tint']);
    expect(parseServerPath('Rows[2].Name')).toEqual(['Rows', 2, 'Name']);
    expect(parseServerPath('ModeByFolder["Anime"]')).toEqual(['ModeByFolder', 'Anime']);
    expect(parseServerPath('Map["a.b"].Value')).toEqual(['Map', 'a.b', 'Value']);
    expect(parseServerPath('Map["a\\"b"]')).toEqual(['Map', 'a"b']);
  });

  it('gives no segments for an empty path', () => {
    expect(parseServerPath('')).toEqual([]);
  });
});

describe('getElementAtPath and getFormLevelErrors', () => {
  const shown = { Advanced: false, Default: 'visible', Disable: null, Toggle: null };
  const element = (Kind: string, extra: object = {}) =>
    ({ Kind, Label: Kind, Visibility: shown, ...extra }) as unknown as UiElementType;
  const root = element('section-container', {
    Items: {
      Name: element('string'),
      Nested: element('section-container', { Items: { Mode: element('enum') } }),
      Rows: element('list', { Item: element('section-container', { Items: { Title: element('string') } }) }),
      Weights: element('record', { Item: element('integer') }),
      Secret: element('string', { Visibility: { ...shown, Default: 'hidden' } }),
      Locked: element('string', { Visibility: { ...shown, Default: 'read-only' } }),
      Script: element('code-editor'),
      Expert: element('section-container', {
        Items: { Depth: element('integer') },
        Visibility: { ...shown, Advanced: true },
      }),
    },
  });

  it('finds elements through containers, list rows and record entries', () => {
    expect(getElementAtPath(root, {}, 'Name')?.Kind).toBe('string');
    expect(getElementAtPath(root, {}, 'Nested.Mode')?.Kind).toBe('enum');
    expect(getElementAtPath(root, {}, 'Rows[1].Title')?.Kind).toBe('string');
    expect(getElementAtPath(root, {}, 'Weights["Slow"]')?.Kind).toBe('integer');
  });

  it('finds nothing for a path that leads nowhere', () => {
    expect(getElementAtPath(root, {}, 'Missing')).toBeUndefined();
    expect(getElementAtPath(root, {}, 'Name.Deeper')).toBeUndefined();
  });

  it('keeps only the errors no field can show', () => {
    const errors = { Name: ['a'], Missing: ['b'], Nested: ['c'], 'Rows[0].Title': ['d'], '': ['e'] };
    expect(getFormLevelErrors(errors, root, {}, {}, { showAdvanced: false })).toEqual({
      Missing: ['b'],
      Nested: ['c'],
      '': ['e'],
    });
  });

  it('keeps the errors of fields that are not on screen', () => {
    const errors = { Secret: ['a'], 'Expert.Depth': ['b'] };
    expect(getFormLevelErrors(errors, root, {}, {}, { showAdvanced: false })).toEqual(errors);
    expect(getFormLevelErrors(errors, root, {}, {}, { showAdvanced: true })).toEqual({ Secret: ['a'] });
  });

  it('keeps the errors of members the host names, and of what is inside them', () => {
    const errors = { Name: ['a'], 'Rows[0].Title': ['b'] };
    const view = { hiddenMembers: ['Rows'], showAdvanced: false };
    expect(getFormLevelErrors(errors, root, {}, {}, view)).toEqual({ 'Rows[0].Title': ['b'] });
  });

  it('keeps the errors of fields the host leaves out', () => {
    const errors = { Locked: ['a'], Script: ['b'] };
    expect(getFormLevelErrors(errors, root, {}, {}, { showAdvanced: false })).toEqual({});
    const view = { hideCodeEditors: true, hideReadOnly: true, showAdvanced: false };
    expect(getFormLevelErrors(errors, root, {}, {}, view)).toEqual(errors);
  });
});

describe('server-listed options', () => {
  it('asks a list for its choices, not one of its rows', () => {
    expect(getOptionsPath('Tags[3]')).toBe('Tags');
    expect(getOptionsPath('Rows[2].Name')).toBe('Rows[2].Name');
    expect(getOptionsPath('ModeByFolder["Anime"]')).toBe('ModeByFolder["Anime"]');
    expect(getOptionsPath('ModeByFolder["12"]')).toBe('ModeByFolder["12"]');
  });

  it('matches a stored value to an option by value or by its text', () => {
    const options = [{ Label: 'Web', Value: 8000 }, { Label: 'Shoko Core', Value: 'Shoko.Server' }];
    expect(findOption(options, 8000)?.Label).toBe('Web');
    expect(findOption(options, '8000')?.Label).toBe('Web');
    expect(findOption(options, 'Shoko.Server')?.Label).toBe('Shoko Core');
    expect(findOption(options, 'Uninstalled.Plugin')).toBeUndefined();
  });

  it('matches a structured value whatever the order of its keys', () => {
    const options = [{ Label: 'Pair', Value: { Left: 1, Right: 2 } }];
    expect(findOption(options, { Right: 2, Left: 1 })?.Label).toBe('Pair');
  });

  it('reads the field errors out of a validation problem only', () => {
    expect(getRefusalFieldErrors({ errors: { Name: ['Too short.'] } })).toEqual({ Name: ['Too short.'] });
    expect(getRefusalFieldErrors('Nope')).toBeNull();
    expect(getRefusalFieldErrors({ errors: 'Nope' })).toBeNull();
  });

  it('reads the reason out of a refused request', () => {
    expect(getRefusalMessages({ errors: { 'Options.ApiKey': ['Set an API key.'], Other: ['x', 'y'] } })).toEqual([
      'Set an API key.',
      'x',
      'y',
    ]);
    expect(getRefusalMessages('Nope')).toEqual(['Nope']);
    expect(getRefusalMessages(undefined)).toEqual([]);
    expect(getRefusalMessages('')).toEqual([]);
  });
});

describe('enum checkbox list', () => {
  const members = ['Fast', 'Slow', 'Off'].map(Value => ({
    Alias: [],
    AliasValues: Value === 'Slow' ? ['Careful'] : [],
    Description: null,
    Title: `${Value} mode`,
    Value,
  }));
  const summary = (choices: ReturnType<typeof getEnumCheckboxChoices>) =>
    choices.map(choice => [choice.value, choice.isChecked]);

  it('checks a member stored under an alias', () => {
    expect(summary(getEnumCheckboxChoices(members, null, undefined, ['Careful']))).toEqual([
      ['Fast', false],
      ['Slow', true],
      ['Off', false],
    ]);
  });

  it('lists a stored value that is denied or not offered, so it can be cleared', () => {
    expect(summary(getEnumCheckboxChoices(members, ['Off'], undefined, ['Off', 'Gone']))).toEqual([
      ['Fast', false],
      ['Slow', false],
      ['Off', true],
      ['Gone', true],
    ]);
    const options = [{ Label: 'Custom', Value: 'Custom' }];
    expect(summary(getEnumCheckboxChoices(members, null, options, ['Fast']))).toEqual([
      ['Custom', false],
      ['Fast', true],
    ]);
  });

  it('keeps every other stored value when one is toggled', () => {
    expect(toggleEnumValue(members, ['Gone', 'Fast'], 'Custom', true)).toEqual(['Gone', 'Fast', 'Custom']);
    expect(toggleEnumValue(members, ['Gone', 'Fast'], 'Fast', false)).toEqual(['Gone']);
  });

  it('removes a member stored under an alias', () => {
    expect(toggleEnumValue(members, ['Careful', 'Fast'], 'Slow', false)).toEqual(['Fast']);
  });
});

describe('parseNumberText', () => {
  it('reads negative and decimal numbers', () => {
    expect(parseNumberText('-9', false)).toBe(-9);
    expect(parseNumberText('1.5', true)).toBe(1.5);
    expect(parseNumberText('1.5', false)).toBe(1);
  });

  it('gives nothing for text that is not a number yet', () => {
    expect(parseNumberText('', false)).toBeUndefined();
    expect(parseNumberText('-', false)).toBeUndefined();
  });
});

describe('action parameter validation messages', () => {
  const message = { Kind: 'string', Label: 'Message', MinLength: 3, MaxLength: null } as unknown as UiElementType;

  it('words the schema validator keywords from the element constraints', () => {
    expect(describeValidationMessage('Property Required', message)).toBe('This field is required.');
    expect(describeValidationMessage('String Too Short', message)).toBe('Must be at least 3 characters.');
    expect(describeValidationMessage('String Too Short', { ...message, MinLength: 1 } as UiElementType)).toBe(
      'Must be at least 1 character.',
    );
    expect(describeValidationMessage('Not In Enumeration', message)).toBe('Choose one of the listed values.');
  });

  it('falls back to the keyword it does not know', () => {
    expect(describeValidationMessage('Refused on request.', message)).toBe('Refused on request.');
    expect(describeValidationMessage('String Too Short', undefined)).toBe('Too short.');
  });

  it('describes each error under the member it came for', () => {
    const root = { Kind: 'section-container', Items: { Message: message } } as unknown as UiElementType;
    expect(describeValidationErrors({ Message: ['String Too Short'], Other: ['Property Required'] }, root, {})).toEqual(
      {
        Message: ['Must be at least 3 characters.'],
        Other: ['This field is required.'],
      },
    );
  });
});
