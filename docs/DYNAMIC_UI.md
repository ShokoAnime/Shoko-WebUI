# Dynamic UI

Developer-level specification for the generic renderer of the server's `UiDefinition`
documents (`src/components/DynamicUi/`) and its supporting layers
(`src/core/utilities/dynamicForm.ts`, `src/core/utilities/dynamicValues.ts`,
`src/core/react-query/configuration/`, `src/core/react-query/action/`). It covers the data
model, how paths and conditions work, how the form talks to the server, and how to extend it.

This document describes the *current, shipped* implementation, not a design proposal. The
server side is ShokoServer PR #1414 (`Shoko.Abstractions/UI/*`); the design discussion is
ShokoAnime/Shoko-WebUI#1445.

## 1. The three documents

| Document | Endpoint | What it is |
|---|---|---|
| Definition | `GET Configuration/{id}/UiDefinition`, `GET Action/{id}/UiDefinition` | The render-ready element tree: labels, kinds, constraints, conditions, layout. |
| Values | `GET`/`PUT Configuration/{id}` | The plain JSON the user edits. For an action, the body of the invocation. |
| Schema | `GET Configuration/{id}/Schema` | The old JSON Schema with `x-uiDefinition`. **Not used any more**; the WebUI no longer reads it. |

The renderer is *type-driven*: it walks the definition and binds each element to the value
at the element's path. It never guesses a kind from a value. The draft is the whole values
document, held by the host and passed down as `value` / `onChange`.

## 2. Data model

Types live in `src/core/types/api/configuration.ts`.

- `UiElementType` is a union discriminated on `Kind`: `section-container`, `boolean`,
  `integer`, `float`, `string`, `text-area`, `password`, `code-editor`, `enum`, `list`,
  `record`, `select`, `reference`, `unknown`. `UiElementOfKindType<'list'>` narrows it.
- Every element carries the base fields (`UiBaseElementType`): `Label`, `Description`
  (Markdown), `Size`, `Visibility`, `Badge`, `RequiresRestart`, `EnvironmentVariable`,
  `ReactsToLiveEdit`, `HasOptions`, `Default`, `IsRequired`, `IsNullable`, `DeniedValues`.
- A `section-container` has `Items` (by member name), `Structure` (the order: `item`,
  `action` or `floating-section` entries), `Actions`, `FloatingSections`, `SectionType`
  (`field-set`, `minimal`, `tab`, `checkbox`) and `Start`/`EndActions`.
- `reference` points into `Definitions` (hoisted elements, only used to break cycles).
  Always go through `resolveReference`; never read `.Kind` on an unresolved element.
- `list` has `Item` and a `ListType` (`flat`, `enum-checkbox`, `complex-dropdown`,
  `complex-tab`, `complex-inline`). `record` has `KeyItem`, `Item` and a `RecordType`
  (`flat`, `complex-dropdown`, `complex-tab`).
- `select` is thin: its options and groups live in the *value* (`{ Options, Groups }`).

## 3. Paths and conditions

Paths use the server's syntax: `Nested.Mode`, `Rows[2].Name`, `ModeByFolder["Anime"]`.
`appendMemberPath`, `appendIndexPath` and `appendKeyPath` build them and `parseServerPath`
reads them. Everything that talks to the server (live edit, actions, options, validation
errors) is keyed by such a path.

Conditions (`isConditionMet`) compare a path *relative to the object the element sits in*
against a value. A relative path may descend into nested objects but never climbs out and
never goes through a list or record index. An operator the client does not know counts as
unmet. Conditions read the unsaved draft. There is deliberately no AND/OR.

Visibility is a default (`visible`, `hidden`, `read-only`), an `Advanced` flag (hidden
until "Show advanced settings"), a `Toggle` condition that switches the state, and a
`Disable` condition. `resolveVisibilityState`, `isElementShown` and `isElementDisabled`
compute them; `DynamicElement` applies them to every element.

## 4. Renderer architecture

```
DynamicUiForm            loads the definition, owns showAdvanced, provides DynamicUiContext
└─ DynamicElement        resolves references, applies visibility/disable, live-edit events
   ├─ container/         DynamicContainer → ContainerStructure | ContainerTabs, FloatingSection, ActionBar
   ├─ field/             ScalarField, EnumField, TextAreaField, CodeEditorField, SelectField,
   │                     OptionsField, PasswordInput; ElementFrame wraps label, errors, description
   ├─ list/              ListField → FlatList | EnumCheckboxList | StackedList | PickedList
   ├─ record/            RecordField → FlatRecord | PickedRecord, NewEntryControl
   └─ entry/             RowActions, EntryCard, EntryPicker, EmptyEntries, AddRowButton
```

- `DynamicElement` is the single dispatch point (`renderElement`, a switch on `Kind`). A new
  kind is a new case there plus a component under `field/`.
- `ElementFrame` is the cross-cutting wrapper for a field: label (with badge, restart and
  environment-variable markers via `FieldLabel`), the errors for the element's path, and
  the Markdown description.
- `DynamicUiContext` carries what every level needs: `source`, `definitions`, `draft`,
  `errors`, `showAdvanced`, `isModified`, `pendingAction`, `onAction`, `onReact`, and the host
  flags `hideReadOnly` and `hideCodeEditors`.
- The form never owns the values. A host passes `value`, `onChange`, `errors`,
  `onErrorsChange` and optionally `savedValue` (used by `DisableIfNoChanges` actions).

### Sources

`DynamicUiForm` takes `source: UiSourceType`:

- `{ kind: 'configuration', id }`: definition from `Configuration/{id}/UiDefinition`; live edit
  and action buttons are available.
- `{ kind: 'action', id, invokeUrl }`: definition from `Action/{id}/UiDefinition`; options come
  from `{invokeUrl}/Options`; there is no live edit or action button.

## 5. Draft state, live edit, actions

`useFormInteractions` is the only place that talks to `LiveEdit` and `PerformAction`.

- **Live edit.** An element lists the events it wants in `ReactsToLiveEdit` (`all`, `edited`,
  `focused`, `unfocused`, `clicked`, ...). `DynamicElement` calls `onReact(path, event)`; the
  hook debounces (300 ms per path and event), posts the draft and numbers its own requests so a
  stale answer never overwrites a newer one. A failed live edit is ignored.
  `view-changed` and `new-value` are not sent.
- **Actions.** `ActionButton` calls `onAction(action, path)`. Pinned (`Start`/`EndActions`)
  and inline buttons use the same path.
- **One result path.** Both answer with `ConfigurationActionResultType`. `applyResult`
  applies `PatchOperations` (JSON Patch against the posted draft, via `applyResultPatch`),
  merges `ValidationErrors` by path (`mergeValidationErrors`, honouring
  `KeepExistingValidationErrors`), shows `Messages` as toasts, handles `ShowSaveMessage`,
  `Refresh` and `Redirect`. A `400` from `PerformAction` is either a validation problem or
  plain text.
- **Errors.** Field errors are matched by exact path in `ElementFrame`. Errors that match no
  rendered field (`getFormLevelErrors`) appear in `FormErrors` at the top.
- **Mutations that show their own errors** set `meta: { handlesErrors: true }`, so the global
  `MutationCache` toast skips them.

## 6. Server-listed options

An element with `HasOptions` has its choices fetched with `POST …/Options?path=` and the
current draft as the body (`useUiOptionsQuery`, wrapped by `useElementOptions`).

- The query key includes the path and the draft; the draft is debounced (400 ms) and any edit
  refetches, because the definition does not say what a provider depends on. Failed requests
  are not retried.
- The path is the element's own path, except a list's entries, which ask under the list
  (`getOptionsPath` strips a trailing `[n]`). A record's keys ask under the record, its
  values under `Record["key"]`. Keys and values are independent requests.
- Scalars render as `OptionsField`, a select by option label. Enums are narrowed to the listed
  values. `EnumCheckboxList` narrows too. Record keys use the labels everywhere (`getKeyLabel`)
  and for the new-key picker.
- A stored value that is not listed stays visible as raw text (`findOption`). A refusal (`400`)
  leaves a disabled select holding the stored value with the server's messages under it.
- Filtering is client side only; there is no server search.

## 7. Masked secrets

A `password` element's value may be a server placeholder meaning "unchanged". It is opaque:
`PasswordInput` compares the value with what the server sent and what the field itself wrote
and never parses or displays the placeholder. Do not add parsing for it.

## 8. Consumers

| Consumer | Files | Notes |
|---|---|---|
| Plugin settings page | `pages/settings/tabs/PluginConfigurationSettings.tsx` | Lists the plugin's configurations (`GET Configuration?hidden=true`, because every configuration reports `IsHidden`) as tabs; uses `ConfigurationEditor`. |
| Metadata provider settings | `components/Settings/MetadataSitesSettings/MetadataProviderConfiguration.tsx` | Lazy: the editor is enabled when the section opens. |
| Renamer | `pages/utilities/Renamer.tsx`, `Utilities/Renamer/RenamerScript.tsx` | `hideCodeEditors`; the script is edited in its own panel, found as the first `code-editor` member of the definition. |
| Airing schedule options | `pages/settings/tabs/AiringScheduleSettings.tsx` | `hideReadOnly`, and `hiddenMembers` for the preferred channels and tracks; changes go into the page's draft per changed key. |
| Action parameters | `components/Dialogs/ActionParametersModal.tsx`, `ServerActionList.tsx` | See below. |

`ConfigurationEditor` is the shared "load, edit, Discard/Save" host: it owns the draft and the
errors (both reset when the saved configuration changes) and shows save errors inline.

The server sends terse validation keywords such as `Property Required`, for saves as well as
actions. `DynamicUiForm` words them with `describeValidationErrors`, so hosts pass errors on as
they came.

### Action parameters

The Actions modal has a Server tab listing the global actions from `GET Action`. An action
with `HasParameters` opens `ActionParametersModal`, otherwise a confirmation (when
`RequiresConfirmation`) or an immediate run. The modal starts from `createDefaultValue` and
posts the parameters to `invokeUrl`. A `400` validation problem is shown on the fields; a
plain-text `400`/`404` becomes a form-level message. A valid call answers `200` with no body.

## 9. Known limits

- No AND/OR across conditions.
- `view-changed` and `new-value` live-edit events are not sent; action `Icon` is ignored.
- No tag-style control for `select`; no bulk invocation of actions.
- Actions of series, episode, video or group scope have no entry point in the WebUI yet
  (`ActionParametersModal` already accepts a scoped `invokeUrl`).
- The Server tab cannot tell plugin actions from built-in ones, so built-ins that overlap the
  quick actions also appear.
- `PluginPageEmbed` (iframe plugin pages) is legacy and kept only for plugins that still ship one.
- Only three validation keywords from an action's `400` were seen on a real server
  (`Property Required`, `String Too Short`, `Not In Enumeration`); the others in
  `describeValidationMessage` are inferred.

## 10. Extending and testing

- **A new element kind:** add it to `UiElementType`, add a case in `renderElement`, write the
  field under `field/` using `ElementFrame`, and teach `createDefaultValue`
  (`dynamicValues.ts`) its empty value.
- **Behaviour that does not need the DOM** (paths, conditions, patches, errors, value helpers)
  belongs in `dynamicForm.ts` / `dynamicValues.ts` with tests in
  `tests/core/utilities/`. Components are not unit tested.
- **Manual testing** uses the test plugin
  (https://github.com/revam/dotnet-shoko-plugin-genui-test): one configuration per level of
  reactivity plus a global and a series action. Plugin settings pages show all of its
  configurations as tabs.
