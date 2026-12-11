import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import FieldErrors from '@/components/DynamicUi/field/FieldErrors';
import UnsupportedElement from '@/components/DynamicUi/UnsupportedElement';
import useElementOptions from '@/components/DynamicUi/useElementOptions';
import Checkbox from '@/components/Input/Checkbox';
import { getEnumCheckboxChoices, getOptionText, resolveReference, toggleEnumValue } from '@/core/utilities/dynamicForm';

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

  const choices = getEnumCheckboxChoices(item.Values, item.DeniedValues, options, items);
  const isFull = element.MaxItems !== null && items.length >= element.MaxItems;
  const isAtMinimum = element.MinItems !== null && items.length <= element.MinItems;

  return (
    <div className="flex flex-col gap-y-2">
      {error && <FieldErrors messages={error} />}
      {choices.map(({ isChecked, title, value }) => (
        <Checkbox
          disabled={disabled || (isChecked ? isAtMinimum : isFull)}
          id={`dynamic-ui-${configurationId}-${path}-${getOptionText(value)}`}
          isChecked={isChecked}
          key={getOptionText(value)}
          label={title}
          labelRight
          onChange={event => onChange(toggleEnumValue(item.Values, items, value, event.target.checked))}
        />
      ))}
    </div>
  );
};

export default EnumCheckboxList;
