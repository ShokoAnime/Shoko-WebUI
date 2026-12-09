import { useState } from 'react';

import AddRowButton from '@/components/DynamicUi/AddRowButton';
import DynamicElement from '@/components/DynamicUi/DynamicElement';
import RowActions from '@/components/DynamicUi/RowActions';
import Select from '@/components/Input/Select';
import TabPills from '@/components/TabPills';
import { appendIndexPath, getRowText } from '@/core/utilities/dynamicForm';

import type { ListLayoutProps } from '@/components/DynamicUi/ListField';

type Props = ListLayoutProps & {
  picker: 'dropdown' | 'tab';
};

/** One row shown at a time, chosen from a dropdown or from tabs. */
const PickedList = ({ picker, ...props }: Props) => {
  const { canAdd, canRemove, disabled, element, items, onAdd, onMove, onRemove, onSetItem, path, scope } = props;
  const [selected, setSelected] = useState(0);
  const active = Math.min(selected, items.length - 1);

  const labels = items.map((item, index) => getRowText(item, element.ItemTitlePath) ?? `#${index + 1}`);
  const category = active >= 0 ? getRowText(items[active], element.ItemCategoryPath) : undefined;

  return (
    <div className="flex flex-col gap-y-3">
      {items.length > 0 && picker === 'tab' && (
        <TabPills
          tabs={labels.map((label, index) => ({
            active: index === active,
            id: String(index),
            name: <span>{label}</span>,
            onClick: () => setSelected(index),
          }))}
        />
      )}
      {items.length > 0 && picker === 'dropdown' && (
        <Select
          id={`dynamic-ui-${path}-picker`}
          onChange={event => setSelected(Number(event.target.value))}
          value={active}
        >
          {labels.map((label, index) => (
            // oxlint-disable-next-line react/no-array-index-key -- rows have no identity of their own
            <option key={index} value={index}>{label}</option>
          ))}
        </Select>
      )}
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
            disabled={disabled}
            isFirst={active === 0}
            isLast={active === items.length - 1}
            onMoveDown={element.Sortable
              ? () => {
                onMove(active, 1);
                setSelected(active + 1);
              }
              : undefined}
            onMoveUp={element.Sortable
              ? () => {
                onMove(active, -1);
                setSelected(active - 1);
              }
              : undefined}
            onRemove={canRemove ? () => onRemove(active) : undefined}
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
      {items.length === 0 && <span className="text-sm opacity-65">No entries.</span>}
    </div>
  );
};

export default PickedList;
