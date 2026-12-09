import { useState } from 'react';

import AddRowButton from '@/components/DynamicUi/AddRowButton';
import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import Input from '@/components/Input/Input';
import Select from '@/components/Input/Select';
import { resolveReference } from '@/core/utilities/dynamicForm';
import { getUnusedKeyChoices } from '@/core/utilities/dynamicValues';

import type { RecordLayoutProps } from '@/components/DynamicUi/RecordField';

type Props = Pick<RecordLayoutProps, 'canAdd' | 'element' | 'onAdd' | 'path' | 'record'> & {
  onAdded?: (key: string) => void;
};

/** A new entry picks its key first: from the enum's unused members, or typed in for any other key. */
const NewEntryControl = ({ canAdd, element, onAdd, onAdded, path, record }: Props) => {
  const { definitions } = useDynamicUiContext();
  const [typed, setTyped] = useState('');
  const [picked, setPicked] = useState('');

  const keyElement = resolveReference(element.KeyItem, definitions);
  const choices = getUnusedKeyChoices(element.KeyItem, record, definitions);
  const isEnum = keyElement?.Kind === 'enum';
  const key = isEnum ? picked : typed.trim();
  const isTaken = key in record;
  const id = `dynamic-ui-${path}-new-key`;

  const handleAdd = () => {
    onAdd(key);
    onAdded?.(key);
    setTyped('');
    setPicked('');
  };

  return (
    <div className="flex items-center gap-x-2">
      <div className="grow">
        {isEnum
          ? (
            <Select disabled={!canAdd} id={id} onChange={event => setPicked(event.target.value)} value={picked}>
              <option value="">Choose a key</option>
              {choices.map(choice => <option key={choice.Value} value={choice.Value}>{choice.Title}</option>)}
            </Select>
          )
          : (
            <Input
              disabled={!canAdd}
              id={id}
              onChange={event => setTyped(event.target.value)}
              placeholder="New key"
              type="text"
              value={typed}
            />
          )}
      </div>
      <AddRowButton disabled={!canAdd || key === '' || isTaken} onClick={handleAdd} />
    </div>
  );
};

export default NewEntryControl;
