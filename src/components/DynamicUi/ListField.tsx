import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import ElementFrame from '@/components/DynamicUi/ElementFrame';
import EnumCheckboxList from '@/components/DynamicUi/EnumCheckboxList';
import FlatList from '@/components/DynamicUi/FlatList';
import PickedList from '@/components/DynamicUi/PickedList';
import StackedList from '@/components/DynamicUi/StackedList';
import { createDefaultValue, moveItem } from '@/core/utilities/dynamicValues';

import type { UiElementOfKindType } from '@/core/types/api/configuration';

type Props = {
  disabled: boolean;
  element: UiElementOfKindType<'list'>;
  onChange: (value: unknown) => void;
  path: string;
  scope: unknown;
  value: unknown;
};

/** What every list layout works with: the rows and what can be done to them. */
export type ListLayoutProps = {
  canAdd: boolean;
  canRemove: boolean;
  disabled: boolean;
  element: UiElementOfKindType<'list'>;
  items: unknown[];
  onAdd: () => void;
  onMove: (index: number, offset: number) => void;
  onRemove: (index: number) => void;
  onSetItem: (index: number, value: unknown) => void;
  path: string;
  scope: unknown;
};

const ListField = ({ disabled, element, onChange, path, scope, value }: Props) => {
  const { definitions } = useDynamicUiContext();
  const items = Array.isArray(value) ? (value as unknown[]) : [];

  const layout: ListLayoutProps = {
    canAdd: !disabled && !element.HideAddAction && (element.MaxItems === null || items.length < element.MaxItems),
    canRemove: !disabled && !element.HideRemoveAction && (element.MinItems === null || items.length > element.MinItems),
    disabled,
    element,
    items,
    onAdd: () => onChange([...items, createDefaultValue(element.Item, definitions)]),
    onMove: (index, offset) => onChange(moveItem(items, index, offset)),
    onRemove: index => onChange(items.filter((_, position) => position !== index)),
    onSetItem: (index, next) => onChange(items.map((current, position) => (position === index ? next : current))),
    path,
    scope,
  };

  let body;
  switch (element.ListType) {
    case 'enum-checkbox':
      body = <EnumCheckboxList {...layout} onChange={onChange} />;
      break;
    case 'complex-dropdown':
      body = <PickedList {...layout} picker="dropdown" />;
      break;
    case 'complex-tab':
      body = <PickedList {...layout} picker="tab" />;
      break;
    case 'complex-inline':
      body = <StackedList {...layout} />;
      break;
    default:
      body = <FlatList {...layout} />;
  }

  return <ElementFrame element={element} path={path}>{body}</ElementFrame>;
};

export default ListField;
