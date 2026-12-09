import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import UnsupportedElement from '@/components/DynamicUi/UnsupportedElement';
import Checkbox from '@/components/Input/Checkbox';
import { findEnumMember, getEnumChoices, resolveReference } from '@/core/utilities/dynamicForm';

import type { ListLayoutProps } from '@/components/DynamicUi/ListField';

type Props = ListLayoutProps & {
  onChange: (value: unknown) => void;
};

/** A checkbox per member of the item's enum. The value is the array of the checked members' names. */
const EnumCheckboxList = ({ disabled, element, items, onChange, path }: Props) => {
  const { configurationId, definitions } = useDynamicUiContext();
  const item = resolveReference(element.Item, definitions);

  if (item?.Kind !== 'enum') {
    return <UnsupportedElement label={element.Label} reason="A checkbox list needs an enum item." />;
  }

  const checked = items.flatMap((entry) => {
    const member = findEnumMember(item.Values, entry);
    return member ? [member.Value] : [];
  });
  const choices = getEnumChoices(item.Values, item.DeniedValues);

  return (
    <div className="flex flex-col gap-y-2">
      {choices.map(choice => (
        <Checkbox
          disabled={disabled}
          id={`dynamic-ui-${configurationId}-${path}-${choice.Value}`}
          isChecked={checked.includes(choice.Value)}
          key={choice.Value}
          label={choice.Title}
          labelRight
          onChange={event =>
            onChange(
              item.Values
                .map(member => member.Value)
                .filter(name => (name === choice.Value ? event.target.checked : checked.includes(name))),
            )}
        />
      ))}
    </div>
  );
};

export default EnumCheckboxList;
