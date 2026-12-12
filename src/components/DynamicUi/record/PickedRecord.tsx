import { useState } from 'react';

import DynamicElement from '@/components/DynamicUi/DynamicElement';
import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import EmptyEntries from '@/components/DynamicUi/entry/EmptyEntries';
import EntryPicker from '@/components/DynamicUi/entry/EntryPicker';
import RowActions from '@/components/DynamicUi/entry/RowActions';
import NewEntryControl from '@/components/DynamicUi/record/NewEntryControl';
import { appendKeyPath, getRowText } from '@/core/utilities/dynamicForm';

import type { RecordLayoutProps } from '@/components/DynamicUi/record/RecordField';

type Props = RecordLayoutProps & {
  picker: 'dropdown' | 'tab';
};

const PickedRecord = ({ picker, ...props }: Props) => {
  const { canRemove, disabled, element, entries, getKeyLabel, onMove, onRemove, onSetValue, path, scope } = props;
  const { configurationId } = useDynamicUiContext();
  const [selectedKey, setSelectedKey] = useState('');
  const activeKey = entries.some(([key]) => key === selectedKey) ? selectedKey : (entries[0]?.[0] ?? '');
  const activeIndex = entries.findIndex(([key]) => key === activeKey);

  const labels = entries.map(([key, entryValue]) => ({
    key,
    label: getRowText(entryValue, element.ItemTitlePath) ?? getKeyLabel(key),
  }));
  const category = activeIndex >= 0 ? getRowText(entries[activeIndex][1], element.ItemCategoryPath) : undefined;

  return (
    <div className="flex flex-col gap-y-3">
      <EntryPicker
        activeId={activeKey}
        entries={labels.map(entry => ({ id: entry.key, label: entry.label }))}
        id={`dynamic-ui-${configurationId}-${path}-picker`}
        onSelect={setSelectedKey}
        picker={picker}
      />
      {activeIndex >= 0 && (
        <div className="flex justify-end">
          <RowActions
            canRemove={canRemove}
            count={entries.length}
            disabled={disabled}
            index={activeIndex}
            onMove={offset => onMove(activeKey, offset)}
            onRemove={() => onRemove(activeKey)}
            sortable={element.Sortable}
          />
        </div>
      )}
      {category && <span className="text-sm opacity-65">{category}</span>}
      {activeIndex >= 0 && (
        <DynamicElement
          disabled={disabled}
          element={element.Item}
          hideHeader
          key={activeKey}
          onChange={next => onSetValue(activeKey, next)}
          path={appendKeyPath(path, activeKey)}
          scope={scope}
          value={entries[activeIndex][1]}
        />
      )}
      {entries.length === 0 && <EmptyEntries />}
      {!element.HideAddAction && <NewEntryControl {...props} onAdded={setSelectedKey} />}
    </div>
  );
};

export default PickedRecord;
