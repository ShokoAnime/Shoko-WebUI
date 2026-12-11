import { useState } from 'react';

import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import AddRowButton from '@/components/DynamicUi/entry/AddRowButton';
import FieldErrors from '@/components/DynamicUi/field/FieldErrors';
import Input from '@/components/Input/Input';
import Select from '@/components/Input/Select';
import { getOptionText, resolveReference } from '@/core/utilities/dynamicForm';
import { getUnusedKeyChoices, isReservedKey } from '@/core/utilities/dynamicValues';

import type { RecordLayoutProps } from '@/components/DynamicUi/record/RecordField';

type Props =
  & Pick<RecordLayoutProps, 'canAdd' | 'element' | 'keyOptions' | 'listsKeys' | 'onAdd' | 'path' | 'record'>
  & {
    onAdded?: (key: string) => void;
  };

const NewEntryControl = ({ canAdd, element, keyOptions, listsKeys, onAdd, onAdded, path, record }: Props) => {
  const { configurationId, definitions } = useDynamicUiContext();
  const [typed, setTyped] = useState('');
  const [picked, setPicked] = useState('');

  const keyElement = resolveReference(element.KeyItem, definitions);
  const choices = keyOptions
    ? keyOptions.filter(option => !Object.hasOwn(record, getOptionText(option.Value))).map(option => ({
      Title: option.Label,
      Value: getOptionText(option.Value),
    }))
    : getUnusedKeyChoices(element.KeyItem, record, definitions);
  const isEnum = keyElement?.Kind === 'enum' || listsKeys;
  const key = isEnum ? picked : typed.trim();
  const isTaken = Object.hasOwn(record, key);
  const isReserved = isReservedKey(key);
  const id = `dynamic-ui-${configurationId}-${path}-new-key`;

  const handleAdd = () => {
    onAdd(key);
    onAdded?.(key);
    setTyped('');
    setPicked('');
  };

  return (
    <div className="flex flex-col gap-y-1">
      <div className="flex items-center gap-x-2">
        <div className="grow">
          {isEnum
            ? (
              <Select
                disabled={!canAdd || (listsKeys && !keyOptions)}
                id={id}
                onChange={event => setPicked(event.target.value)}
                value={picked}
              >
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
        <AddRowButton disabled={!canAdd || key === '' || isTaken || isReserved} onClick={handleAdd} />
      </div>
      {isReserved && <FieldErrors messages={['This name cannot be used as a key.']} />}
    </div>
  );
};

export default NewEntryControl;
