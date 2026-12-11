import { useState } from 'react';

import DynamicElement from '@/components/DynamicUi/DynamicElement';
import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import AddRowButton from '@/components/DynamicUi/entry/AddRowButton';
import EmptyEntries from '@/components/DynamicUi/entry/EmptyEntries';
import EntryPicker from '@/components/DynamicUi/entry/EntryPicker';
import RowActions from '@/components/DynamicUi/entry/RowActions';
import { appendIndexPath, getRowText } from '@/core/utilities/dynamicForm';

import type { ListLayoutProps } from '@/components/DynamicUi/list/ListField';

type Props = ListLayoutProps & {
  picker: 'dropdown' | 'tab';
};

const PickedList = ({ picker, ...props }: Props) => {
  const { canAdd, canRemove, disabled, element, items, onAdd, onMove, onRemove, onSetItem, path, scope } = props;
  const { configurationId } = useDynamicUiContext();
  const [selected, setSelected] = useState(0);
  const active = Math.min(selected, items.length - 1);

  const labels = items.map((item, index) => getRowText(item, element.ItemTitlePath) ?? `#${index + 1}`);
  const category = active >= 0 ? getRowText(items[active], element.ItemCategoryPath) : undefined;

  return (
    <div className="flex flex-col gap-y-3">
      <EntryPicker
        activeId={String(active)}
        entries={labels.map((label, index) => ({ id: String(index), label }))}
        id={`dynamic-ui-${configurationId}-${path}-picker`}
        onSelect={id => setSelected(Number(id))}
        picker={picker}
      />
      <div className="flex items-center justify-between gap-x-2">
        {!element.HideAddAction && (
          <AddRowButton
            disabled={!canAdd}
            onClick={() => {
              onAdd();
              setSelected(items.length);
            }}
          />
        )}
        {active >= 0 && (
          <RowActions
            canRemove={canRemove}
            count={items.length}
            disabled={disabled}
            index={active}
            onMove={(offset) => {
              onMove(active, offset);
              setSelected(active + offset);
            }}
            onRemove={() => onRemove(active)}
            sortable={element.Sortable}
          />
        )}
      </div>
      {category && <span className="text-sm opacity-65">{category}</span>}
      {active >= 0 && (
        <DynamicElement
          disabled={disabled}
          element={element.Item}
          hideHeader
          key={active}
          onChange={next => onSetItem(active, next)}
          path={appendIndexPath(path, active)}
          scope={scope}
          value={items[active]}
        />
      )}
      {items.length === 0 && <EmptyEntries />}
    </div>
  );
};

export default PickedList;
