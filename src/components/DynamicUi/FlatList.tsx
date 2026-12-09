import AddRowButton from '@/components/DynamicUi/AddRowButton';
import DynamicElement from '@/components/DynamicUi/DynamicElement';
import RowActions from '@/components/DynamicUi/RowActions';
import { appendIndexPath } from '@/core/utilities/dynamicForm';
import { findDuplicateIndexes } from '@/core/utilities/dynamicValues';

import type { ListLayoutProps } from '@/components/DynamicUi/ListField';

/** One field per index, with the reorder and remove controls the list allows. */
const FlatList = (props: ListLayoutProps) => {
  const { canAdd, canRemove, disabled, element, items, onAdd, onMove, onRemove, onSetItem, path, scope } = props;
  const duplicates = element.UniqueItems ? findDuplicateIndexes(items) : new Set<number>();

  return (
    <div className="flex flex-col gap-y-2">
      {items.map((item, index) => (
        // oxlint-disable-next-line react/no-array-index-key -- rows have no identity of their own
        <div key={index} className="flex flex-col gap-y-1">
          <div className="flex items-center gap-x-2">
            <div className="grow">
              <DynamicElement
                disabled={disabled}
                element={element.Item}
                onChange={next => onSetItem(index, next)}
                path={appendIndexPath(path, index)}
                scope={scope}
                value={item}
              />
            </div>
            <RowActions
              disabled={disabled}
              isFirst={index === 0}
              isLast={index === items.length - 1}
              onMoveDown={element.Sortable ? () => onMove(index, 1) : undefined}
              onMoveUp={element.Sortable ? () => onMove(index, -1) : undefined}
              onRemove={canRemove ? () => onRemove(index) : undefined}
            />
          </div>
          {duplicates.has(index) && <span className="text-sm text-panel-text-warning">Duplicate entry</span>}
        </div>
      ))}
      {items.length === 0 && <span className="text-sm opacity-65">No entries.</span>}
      {!element.HideAddAction && <AddRowButton disabled={!canAdd} onClick={onAdd} />}
    </div>
  );
};

export default FlatList;
