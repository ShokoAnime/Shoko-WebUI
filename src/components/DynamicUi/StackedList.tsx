import AddRowButton from '@/components/DynamicUi/AddRowButton';
import DynamicElement from '@/components/DynamicUi/DynamicElement';
import RowActions from '@/components/DynamicUi/RowActions';
import { appendIndexPath, getRowText } from '@/core/utilities/dynamicForm';

import type { ListLayoutProps } from '@/components/DynamicUi/ListField';

/** Every row drawn in full, one after another, each under its own title. */
const StackedList = (props: ListLayoutProps) => {
  const { canAdd, canRemove, disabled, element, items, onAdd, onMove, onRemove, onSetItem, path, scope } = props;

  return (
    <div className="flex flex-col gap-y-4">
      {items.map((item, index) => {
        const category = getRowText(item, element.ItemCategoryPath);
        return (
          // oxlint-disable-next-line react/no-array-index-key -- rows have no identity of their own
          <div key={index} className="flex flex-col gap-y-3 rounded-lg border border-panel-border p-4">
            <div className="flex items-center justify-between gap-x-2">
              <div className="flex flex-col">
                <span className="font-semibold">{getRowText(item, element.ItemTitlePath) ?? `#${index + 1}`}</span>
                {category && <span className="text-sm opacity-65">{category}</span>}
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
            <DynamicElement
              disabled={disabled}
              element={element.Item}
              hideHeader
              onChange={next => onSetItem(index, next)}
              path={appendIndexPath(path, index)}
              scope={scope}
              value={item}
            />
          </div>
        );
      })}
      {items.length === 0 && <span className="text-sm opacity-65">No entries.</span>}
      {!element.HideAddAction && <AddRowButton disabled={!canAdd} onClick={onAdd} />}
    </div>
  );
};

export default StackedList;
