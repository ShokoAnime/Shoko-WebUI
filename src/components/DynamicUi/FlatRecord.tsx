import DynamicElement from '@/components/DynamicUi/DynamicElement';
import NewEntryControl from '@/components/DynamicUi/NewEntryControl';
import RowActions from '@/components/DynamicUi/RowActions';
import { appendKeyPath } from '@/core/utilities/dynamicForm';

import type { RecordLayoutProps } from '@/components/DynamicUi/RecordField';

/** One row per key, the key as the row's label and its value beside it. */
const FlatRecord = (props: RecordLayoutProps) => {
  const { canRemove, disabled, element, entries, getKeyLabel, onMove, onRemove, onSetValue, path, scope } = props;

  return (
    <div className="flex flex-col gap-y-2">
      {entries.map(([key, entryValue], index) => (
        <div key={key} className="flex items-center gap-x-3">
          <span className="w-40 shrink-0 font-semibold wrap-break-word">{getKeyLabel(key)}</span>
          <div className="grow">
            <DynamicElement
              disabled={disabled}
              element={element.Item}
              onChange={next => onSetValue(key, next)}
              path={appendKeyPath(path, key)}
              scope={scope}
              value={entryValue}
            />
          </div>
          <RowActions
            disabled={disabled}
            isFirst={index === 0}
            isLast={index === entries.length - 1}
            onMoveDown={element.Sortable ? () => onMove(key, 1) : undefined}
            onMoveUp={element.Sortable ? () => onMove(key, -1) : undefined}
            onRemove={canRemove ? () => onRemove(key) : undefined}
          />
        </div>
      ))}
      {entries.length === 0 && <span className="text-sm opacity-65">No entries.</span>}
      {!element.HideAddAction && <NewEntryControl {...props} />}
    </div>
  );
};

export default FlatRecord;
