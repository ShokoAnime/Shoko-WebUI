import Select from '@/components/Input/Select';
import TabPills from '@/components/TabPills';

type Props = {
  activeId: string;
  entries: { id: string, label: string }[];
  id: string;
  onSelect: (id: string) => void;
  picker: 'dropdown' | 'tab';
};

const EntryPicker = ({ activeId, entries, id, onSelect, picker }: Props) => {
  if (entries.length === 0) return null;

  if (picker === 'tab') {
    return (
      <TabPills
        tabs={entries.map(entry => ({
          active: entry.id === activeId,
          id: entry.id,
          name: <span>{entry.label}</span>,
          onClick: () => onSelect(entry.id),
        }))}
      />
    );
  }

  return (
    <Select id={id} onChange={event => onSelect(event.target.value)} value={activeId}>
      {entries.map(entry => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
    </Select>
  );
};

export default EntryPicker;
