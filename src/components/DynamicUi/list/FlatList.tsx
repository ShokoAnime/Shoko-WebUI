import DynamicElement from '@/components/DynamicUi/DynamicElement';
import AddRowButton from '@/components/DynamicUi/entry/AddRowButton';
import EmptyEntries from '@/components/DynamicUi/entry/EmptyEntries';
import RowActions from '@/components/DynamicUi/entry/RowActions';
import { appendIndexPath } from '@/core/utilities/dynamicForm';
import { findDuplicateIndexes } from '@/core/utilities/dynamicValues';

import type { ListLayoutProps } from '@/components/DynamicUi/list/ListField';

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
              canRemove={canRemove}
              count={items.length}
              disabled={disabled}
              index={index}
              onMove={offset => onMove(index, offset)}
              onRemove={() => onRemove(index)}
              sortable={element.Sortable}
            />
          </div>
          {duplicates.has(index) && <span className="text-sm text-panel-text-warning">Duplicate entry</span>}
        </div>
      ))}
      {items.length === 0 && <EmptyEntries />}
      {!element.HideAddAction && <AddRowButton disabled={!canAdd} onClick={onAdd} />}
    </div>
  );
};

export default FlatList;
