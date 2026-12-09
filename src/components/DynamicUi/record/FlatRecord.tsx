import DynamicElement from '@/components/DynamicUi/DynamicElement';
import EmptyEntries from '@/components/DynamicUi/entry/EmptyEntries';
import RowActions from '@/components/DynamicUi/entry/RowActions';
import NewEntryControl from '@/components/DynamicUi/record/NewEntryControl';
import { appendKeyPath } from '@/core/utilities/dynamicForm';

import type { RecordLayoutProps } from '@/components/DynamicUi/record/RecordField';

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
            canRemove={canRemove}
            count={entries.length}
            disabled={disabled}
            index={index}
            onMove={offset => onMove(key, offset)}
            onRemove={() => onRemove(key)}
            sortable={element.Sortable}
          />
        </div>
      ))}
      {entries.length === 0 && <EmptyEntries />}
      {!element.HideAddAction && <NewEntryControl {...props} />}
    </div>
  );
};

export default FlatRecord;
