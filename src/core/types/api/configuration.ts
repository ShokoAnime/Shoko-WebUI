import type { PluginInfoType } from '@/core/types/api/plugin';
import type { Operation } from 'fast-json-patch';
import type { JSONSchema4 } from 'json-schema';

export type ConfigurationInfoType = {
  ID: string;
  Name: string;
  RestartPendingFor: string[];
  LoadedEnvironmentVariables: string[];
  Description?: string;
  IsHidden: boolean;
  IsBase: boolean;
  HasCustomActions: boolean;
  HasCustomNewFactory: boolean;
  HasCustomValidation: boolean;
  HasCustomSave: boolean;
  HasCustomLoad: boolean;
  HasLiveEdit: boolean;
  Plugin: PluginInfoType;
};

// ---- Dynamic UI schema types (JSON Schema + x-uiDefinition) ----

export type UiVisibilityType = {
  default: 'hidden' | 'read-only' | 'visible';
  advanced: boolean;
  disableToggle?: { inverseCondition: boolean, path: string, value: unknown };
  toggle?: {
    path: string;
    value: unknown;
    visibility: 'hidden' | 'read-only' | 'visible';
  };
};

export type UiDefinitionType = {
  badge?: { name: string, theme: string };
  codeAutoFormatOnLoad?: boolean;
  codeLanguage?:
    | 'CSharp'
    | 'Ini'
    | 'Java'
    | 'JavaScript'
    | 'Json'
    | 'Lua'
    | 'PlainText'
    | 'Python'
    | 'TypeScript'
    | 'Xml'
    | 'Yaml';
  deniedValues?: unknown[];
  elementSize: 'full' | 'large' | 'normal' | 'small';
  elementType:
    | 'auto'
    | 'code-block'
    | 'enum'
    | 'list'
    | 'password'
    | 'record'
    | 'section-container'
    | 'select'
    | 'text-area';
  enumDefinitions?: { alias: string, aliasValues: string, description: string, title: string, value: string }[];
  enumIsFlag?: boolean;
  envVar?: string;
  envVarOverridable?: boolean;
  group?: string;
  listElementType?: string;
  listHideAddAction?: boolean;
  listHideRemoveAction?: boolean;
  listSortable?: boolean;
  listType?: string;
  listUniqueItems?: boolean;
  primaryKey?: boolean;
  recordElementType?: string;
  recordHideAddAction?: boolean;
  recordHideRemoveAction?: boolean;
  recordSortable?: boolean;
  recordType?: string;
  requiresRestart: boolean;
  sectionAppendFloatingAtEnd?: boolean;
  sectionName?: string;
  sectionType?: 'checkbox' | 'field-set' | 'minimal' | 'tab';
  selectElementType?: string;
  selectMultipleItems?: boolean;
  selectType?: string;
  showSaveAction?: boolean;
  structure?: Record<string, string>;
  visibility?: UiVisibilityType;
};

export type PropertySchemaType = JSONSchema4 & {
  'x-uiDefinition'?: UiDefinitionType;
};

export type FormSchemaType = JSONSchema4 & {
  'x-uiDefinition': UiDefinitionType;
  definitions?: Record<string, PropertySchemaType>;
  properties: Record<string, PropertySchemaType>;
  type: 'object';
};

/** What a save, a live edit or an action on a configuration did. Every field is always present. */
export type ConfigurationActionResultType = {
  ShowSaveMessage: boolean;
  Refresh: boolean;
  /** JSON Patch against the posted draft. `null` when the handler returned nothing to change. */
  PatchOperations: Operation[] | null;
  Messages: { Title?: string, Message: string, Theme?: UiThemeType }[];
  /** The errors, by member path, when the configuration was refused. */
  ValidationErrors: Record<string, string[]> | null;
  KeepExistingValidationErrors: boolean;
  Redirect: { Location: string, OpenInNewTab: boolean } | null;
};

// ---- UiDefinition document (`GET Configuration/{id}/UiDefinition`) ----

export type UiThemeType = 'danger' | 'default' | 'important' | 'primary' | 'secondary' | 'warning';
export type UiSizeType = 'full' | 'large' | 'normal' | 'small';
export type UiVisibilityStateType = 'hidden' | 'read-only' | 'visible';
export type UiReactiveEventType = 'all' | 'clicked' | 'edited' | 'focused' | 'new-value' | 'unfocused' | 'view-changed';

export type UiConditionOperatorType =
  | 'contains'
  | 'equals'
  | 'greater-than'
  | 'in'
  | 'is-empty'
  | 'is-not-empty'
  | 'less-than'
  | 'not-equals'
  | 'not-in';

/** `Path` is relative to the object the element sits in and may descend, never climb out. */
export type UiConditionType = {
  Path: string;
  Operator: UiConditionOperatorType;
  Value: unknown;
  Values: unknown[] | null;
};

export type UiVisibilityConditionType = UiConditionType & { Visibility: UiVisibilityStateType };

export type UiElementVisibilityType = {
  Default: UiVisibilityStateType;
  Advanced: boolean;
  Toggle: UiVisibilityConditionType | null;
  Disable: UiConditionType | null;
};

export type UiCodeLanguageType =
  | 'csharp'
  | 'ini'
  | 'java'
  | 'javascript'
  | 'json'
  | 'lua'
  | 'plain-text'
  | 'python'
  | 'typescript'
  | 'xml'
  | 'yaml';

export type UiBaseElementType = {
  Key: string | null;
  Label: string;
  Description: string | null;
  Size: UiSizeType;
  Visibility: UiElementVisibilityType;
  Badge: { Name: string, Theme: UiThemeType } | null;
  RequiresRestart: boolean;
  EnvironmentVariable: { Name: string, AllowOverride: boolean } | null;
  ReactsToLiveEdit: UiReactiveEventType[];
  HasOptions: boolean;
  Default: unknown;
  IsRequired: boolean;
  IsNullable: boolean;
  DeniedValues: unknown[] | null;
};

export type UiTextFieldsType = {
  MinLength: number | null;
  MaxLength: number | null;
  Pattern: string | null;
  Format: string | null;
};

export type UiActionType = {
  Name: string;
  Title: string;
  Description: string | null;
  Theme: UiThemeType;
  Size: UiSizeType;
  Icon: string | null;
  Toggle: UiConditionType | null;
  Disable: UiConditionType | null;
  DisableIfNoChanges: boolean;
};

export type UiStructureEntryType = {
  Name: string;
  Kind: 'action' | 'floating-section' | 'item';
};

export type UiFloatingSectionType = {
  Title: string;
  Description: string | null;
  HasNestedLiveEdit: boolean;
  StartActions: string[];
  EndActions: string[];
  Structure: UiStructureEntryType[];
};

export type UiEnumValueType = {
  Title: string;
  Description: string | null;
  Value: string;
  Alias: string[];
  AliasValues: string[];
};

export type UiSectionContainerElementType = UiBaseElementType & {
  Kind: 'section-container';
  SectionType: 'checkbox' | 'field-set' | 'minimal' | 'tab';
  ShowSaveAction: boolean;
  HasLiveEdit: boolean;
  HasNestedLiveEdit: boolean;
  PrimaryKey: string | null;
  ToggleMember: string | null;
  Items: Record<string, UiElementType>;
  Actions: Record<string, UiActionType>;
  FloatingSections: Record<string, UiFloatingSectionType>;
  StartActions: string[];
  EndActions: string[];
  Structure: UiStructureEntryType[];
};

export type UiListElementType = UiBaseElementType & {
  Kind: 'list';
  ListType: 'complex-dropdown' | 'complex-inline' | 'complex-tab' | 'enum-checkbox' | 'flat';
  Item: UiElementType;
  Sortable: boolean;
  UniqueItems: boolean;
  HideAddAction: boolean;
  HideRemoveAction: boolean;
  MinItems: number | null;
  MaxItems: number | null;
  ItemTitlePath: string | null;
  ItemCategoryPath: string | null;
};

export type UiRecordElementType = UiBaseElementType & {
  Kind: 'record';
  RecordType: 'complex-dropdown' | 'complex-tab' | 'flat';
  KeyItem: UiElementType;
  Item: UiElementType;
  Sortable: boolean;
  HideAddAction: boolean;
  HideRemoveAction: boolean;
  ItemTitlePath: string | null;
  ItemCategoryPath: string | null;
};

export type UiElementType =
  | (UiBaseElementType & { Kind: 'boolean' })
  | (UiBaseElementType & { Kind: 'enum', Values: UiEnumValueType[] })
  | (UiBaseElementType & { Kind: 'float', Minimum: number | null, Maximum: number | null })
  | (UiBaseElementType & { Kind: 'integer', Minimum: number | null, Maximum: number | null })
  | (UiBaseElementType & { Kind: 'reference', Reference: string })
  | (UiBaseElementType & { Kind: 'select', SelectType: 'checkbox-list' | 'flat-list', MultipleItems: boolean })
  | (UiBaseElementType & { Kind: 'unknown', SchemaType: string | null })
  | (UiBaseElementType & UiTextFieldsType & { Kind: 'password' })
  | (UiBaseElementType & UiTextFieldsType & { Kind: 'string' })
  | (UiBaseElementType & UiTextFieldsType & { Kind: 'text-area' })
  | (UiBaseElementType & UiTextFieldsType & {
    Kind: 'code-editor';
    Language: UiCodeLanguageType;
    AutoFormatOnLoad: boolean;
    ScriptKind: 'function-body' | 'module' | 'script';
    DefinitionsPath: string | null;
  })
  | UiListElementType
  | UiRecordElementType
  | UiSectionContainerElementType;

export type UiElementOfKindType<Kind extends UiElementType['Kind']> = Extract<UiElementType, { Kind: Kind }>;

export type UiDefinitionDocumentType = {
  ID: string;
  Name: string;
  Description: string | null;
  Root: UiElementType;
  /** Hoisted elements, only to break reference cycles. */
  Definitions: Record<string, UiElementType>;
};

// An action's parameters are described and answered at the route the action is invoked on.
export type UiSourceType =
  | { kind: 'configuration', id: string }
  | { kind: 'action', id: string, invokeUrl: string };

export type UiOptionType = {
  Value: unknown;
  Label: string;
};

export type UiSelectValueType = {
  Options: {
    Label: string;
    GroupID: number | null;
    Value: unknown;
    IsSelected: boolean;
    IsDefault: boolean;
    IsDisabled: boolean;
  }[] | null;
  Groups: { ID: number, Label: string, IsDisabled: boolean }[] | null;
};
