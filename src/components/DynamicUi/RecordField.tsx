import { produce } from 'immer';
import { isPlainObject } from 'lodash';

import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import ElementFrame from '@/components/DynamicUi/ElementFrame';
import FlatRecord from '@/components/DynamicUi/FlatRecord';
import PickedRecord from '@/components/DynamicUi/PickedRecord';
import { findEnumMember, resolveReference } from '@/core/utilities/dynamicForm';
import { createDefaultValue, moveEntry } from '@/core/utilities/dynamicValues';

import type { UiElementOfKindType } from '@/core/types/api/configuration';

type Props = {
  disabled: boolean;
  element: UiElementOfKindType<'record'>;
  onChange: (value: unknown) => void;
  path: string;
  scope: unknown;
  value: unknown;
};

/** What every record layout works with: the entries and what can be done to them. */
export type RecordLayoutProps = {
  canAdd: boolean;
  canRemove: boolean;
  disabled: boolean;
  element: UiElementOfKindType<'record'>;
  entries: [string, unknown][];
  getKeyLabel: (key: string) => string;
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

  const layout: RecordLayoutProps = {
    canAdd: !disabled && !element.HideAddAction,
    canRemove: !disabled && !element.HideRemoveAction,
    disabled,
    element,
    entries: Object.entries(record),
    getKeyLabel: key => (keyElement?.Kind === 'enum' ? (findEnumMember(keyElement.Values, key)?.Title ?? key) : key),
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

  return <ElementFrame element={element} path={path}>{body}</ElementFrame>;
};

export default RecordField;
