import { useState } from 'react';

import DynamicElement from '@/components/DynamicUi/DynamicElement';
import NewEntryControl from '@/components/DynamicUi/NewEntryControl';
import RowActions from '@/components/DynamicUi/RowActions';
import Select from '@/components/Input/Select';
import TabPills from '@/components/TabPills';
import { appendKeyPath, getRowText } from '@/core/utilities/dynamicForm';

import type { RecordLayoutProps } from '@/components/DynamicUi/RecordField';

type Props = RecordLayoutProps & {
  picker: 'dropdown' | 'tab';
};

/** One entry shown at a time, chosen by key from a dropdown or from tabs. */
const PickedRecord = ({ picker, ...props }: Props) => {
  const { canRemove, disabled, element, entries, getKeyLabel, onMove, onRemove, onSetValue, path, scope } = props;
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
      {entries.length > 0 && picker === 'tab' && (
        <TabPills
          tabs={labels.map(entry => ({
            active: entry.key === activeKey,
            id: entry.key,
            name: <span>{entry.label}</span>,
            onClick: () => setSelectedKey(entry.key),
          }))}
        />
      )}
      {entries.length > 0 && picker === 'dropdown' && (
        <Select
          id={`dynamic-ui-${path}-picker`}
          onChange={event => setSelectedKey(event.target.value)}
          value={activeKey}
        >
          {labels.map(entry => <option key={entry.key} value={entry.key}>{entry.label}</option>)}
        </Select>
      )}
      {activeIndex >= 0 && (
        <div className="flex justify-end">
          <RowActions
            disabled={disabled}
            isFirst={activeIndex === 0}
            isLast={activeIndex === entries.length - 1}
            onMoveDown={element.Sortable ? () => onMove(activeKey, 1) : undefined}
            onMoveUp={element.Sortable ? () => onMove(activeKey, -1) : undefined}
            onRemove={canRemove ? () => onRemove(activeKey) : undefined}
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
      {entries.length === 0 && <span className="text-sm opacity-65">No entries.</span>}
      {!element.HideAddAction && <NewEntryControl {...props} onAdded={setSelectedKey} />}
    </div>
  );
};

export default PickedRecord;
