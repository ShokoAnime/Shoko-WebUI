import DynamicElement from '@/components/DynamicUi/DynamicElement';
import AddRowButton from '@/components/DynamicUi/entry/AddRowButton';
import EmptyEntries from '@/components/DynamicUi/entry/EmptyEntries';
import EntryCard from '@/components/DynamicUi/entry/EntryCard';
import RowActions from '@/components/DynamicUi/entry/RowActions';
import { appendIndexPath, getRowText } from '@/core/utilities/dynamicForm';

import type { ListLayoutProps } from '@/components/DynamicUi/list/ListField';

const StackedList = (props: ListLayoutProps) => {
  const { canAdd, canRemove, disabled, element, items, onAdd, onMove, onRemove, onSetItem, path, scope } = props;

  return (
    <div className="flex flex-col gap-y-4">
      {items.map((item, index) => (
        <EntryCard
          // oxlint-disable-next-line react/no-array-index-key -- rows have no identity of their own
          key={index}
          actions={
            <RowActions
              canRemove={canRemove}
              count={items.length}
              disabled={disabled}
              index={index}
              onMove={offset => onMove(index, offset)}
              onRemove={() => onRemove(index)}
              sortable={element.Sortable}
            />
          }
          category={getRowText(item, element.ItemCategoryPath)}
          title={getRowText(item, element.ItemTitlePath) ?? `#${index + 1}`}
        >
          <DynamicElement
            disabled={disabled}
            element={element.Item}
            hideHeader
            onChange={next => onSetItem(index, next)}
            path={appendIndexPath(path, index)}
            scope={scope}
            value={item}
          />
        </EntryCard>
      ))}
      {items.length === 0 && <EmptyEntries />}
      {!element.HideAddAction && <AddRowButton disabled={!canAdd} onClick={onAdd} />}
    </div>
  );
};

export default StackedList;
