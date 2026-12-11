import { produce } from 'immer';
import { isPlainObject } from 'lodash';

import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import ElementFrame from '@/components/DynamicUi/field/ElementFrame';
import FieldErrors from '@/components/DynamicUi/field/FieldErrors';
import FlatRecord from '@/components/DynamicUi/record/FlatRecord';
import PickedRecord from '@/components/DynamicUi/record/PickedRecord';
import useElementOptions from '@/components/DynamicUi/useElementOptions';
import { findEnumMember, findOption, resolveReference } from '@/core/utilities/dynamicForm';
import { createDefaultValue, moveEntry } from '@/core/utilities/dynamicValues';

import type { UiElementOfKindType, UiOptionType } from '@/core/types/api/configuration';

type Props = {
  disabled: boolean;
  element: UiElementOfKindType<'record'>;
  onChange: (value: unknown) => void;
  path: string;
  scope: unknown;
  value: unknown;
};

export type RecordLayoutProps = {
  canAdd: boolean;
  canRemove: boolean;
  disabled: boolean;
  element: UiElementOfKindType<'record'>;
  entries: [string, unknown][];
  getKeyLabel: (key: string) => string;
  keyOptions: UiOptionType[] | undefined;
  listsKeys: boolean;
  onAdd: (key: string) => void;
  onMove: (key: string, offset: number) => void;
  onRemove: (key: string) => void;
  onSetValue: (key: string, value: unknown) => void;
  path: string;
  record: Record<string, unknown>;
  scope: unknown;
};

const emptyRecord: Record<string, unknown> = {};

const RecordField = ({ disabled, element, onChange, path, scope, value }: Props) => {
  const { definitions } = useDynamicUiContext();
  const record = isPlainObject(value) ? (value as Record<string, unknown>) : emptyRecord;
  const keyElement = resolveReference(element.KeyItem, definitions);
  const listsKeys = keyElement?.HasOptions === true;
  const { error: keyError, options: keyOptions } = useElementOptions(path, listsKeys);
  const getKeyLabel = (key: string) => {
    const option = keyOptions ? findOption(keyOptions, key) : undefined;
    if (option) return option.Label;
    return keyElement?.Kind === 'enum' ? (findEnumMember(keyElement.Values, key)?.Title ?? key) : key;
  };

  const layout: RecordLayoutProps = {
    canAdd: !disabled && !element.HideAddAction,
    canRemove: !disabled && !element.HideRemoveAction,
    disabled,
    element,
    entries: Object.entries(record),
    getKeyLabel,
    keyOptions,
    listsKeys,
    onAdd: key =>
      onChange(
        produce(record, (draftRecord) => {
          draftRecord[key] = createDefaultValue(element.Item, definitions);
        }),
      ),
    onMove: (key, offset) => onChange(moveEntry(record, key, offset)),
    onRemove: key =>
      onChange(
        produce(record, (draftRecord) => {
          delete draftRecord[key];
        }),
      ),
    onSetValue: (key, next) =>
      onChange(
        produce(record, (draftRecord) => {
          draftRecord[key] = next;
        }),
      ),
    path,
    record,
    scope,
  };

  const body = element.RecordType === 'flat'
    ? <FlatRecord {...layout} />
    : <PickedRecord {...layout} picker={element.RecordType === 'complex-tab' ? 'tab' : 'dropdown'} />;

  return (
    <ElementFrame element={element} path={path}>
      {body}
      {keyError && <FieldErrors messages={keyError} />}
    </ElementFrame>
  );
};

export default RecordField;
