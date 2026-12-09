import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import FieldErrors from '@/components/DynamicUi/field/FieldErrors';
import UnsupportedElement from '@/components/DynamicUi/UnsupportedElement';
import useElementOptions from '@/components/DynamicUi/useElementOptions';
import Checkbox from '@/components/Input/Checkbox';
import { findEnumMember, getEnumChoices, getOptionText, resolveReference } from '@/core/utilities/dynamicForm';

import type { ListLayoutProps } from '@/components/DynamicUi/list/ListField';

type Props = ListLayoutProps & {
  onChange: (value: unknown) => void;
};

const EnumCheckboxList = ({ disabled, element, items, onChange, path }: Props) => {
  const { configurationId, definitions } = useDynamicUiContext();
  const item = resolveReference(element.Item, definitions);
  const { error, options } = useElementOptions(path, item?.HasOptions === true);

  if (item?.Kind !== 'enum') {
    return <UnsupportedElement label={element.Label} reason="A checkbox list needs an enum item." />;
  }

  const checked = items.flatMap((entry) => {
    const member = findEnumMember(item.Values, entry);
    return member ? [member.Value] : [];
  });
  const choices = options
    ? options.map(option => ({ Title: option.Label, Value: getOptionText(option.Value) }))
    : getEnumChoices(item.Values, item.DeniedValues);

  return (
    <div className="flex flex-col gap-y-2">
      {error && <FieldErrors messages={error} />}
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
