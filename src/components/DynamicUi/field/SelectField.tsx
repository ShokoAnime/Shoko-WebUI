import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import ElementFrame from '@/components/DynamicUi/field/ElementFrame';
import Checkbox from '@/components/Input/Checkbox';
import Select from '@/components/Input/Select';
import { setSelectedOption } from '@/core/utilities/dynamicValues';

import type { UiElementOfKindType, UiSelectValueType } from '@/core/types/api/configuration';

type Props = {
  disabled: boolean;
  element: UiElementOfKindType<'select'>;
  onChange: (value: unknown) => void;
  path: string;
  value: unknown;
};

const noGroup = -1;

/** Its choices come from the value it binds to, not from the definition; the server populates them. */
const SelectField = ({ disabled, element, onChange, path, value }: Props) => {
  const { configurationId } = useDynamicUiContext();
  const id = `dynamic-ui-${configurationId}-${path}`;

  const selectValue: UiSelectValueType = (value ?? { Groups: null, Options: null }) as UiSelectValueType;
  const options = selectValue.Options ?? [];
  const groups = selectValue.Groups ?? [];
  const multiple = element.MultipleItems;

  const select = (index: number, selected: boolean) =>
    onChange(setSelectedOption(selectValue, index, selected, multiple));

  const sections = [{ ID: noGroup, IsDisabled: false, Label: '' }, ...groups].map(group => ({
    group,
    members: options.flatMap((option, index) => ((option.GroupID ?? noGroup) === group.ID ? [{ index, option }] : [])),
  })).filter(section => section.members.length > 0);

  let body;
  if (options.length === 0) {
    body = <span className="text-sm opacity-65">No options available.</span>;
  } else if (element.SelectType === 'checkbox-list') {
    body = (
      <div className="flex flex-col gap-y-3">
        {sections.map(section => (
          <div key={section.group.ID} className="flex flex-col gap-y-2">
            {section.group.Label !== '' && <span className="text-sm font-semibold">{section.group.Label}</span>}
            {section.members.map(({ index, option }) => (
              <Checkbox
                disabled={disabled || option.IsDisabled || section.group.IsDisabled}
                id={`${id}-${index}`}
                isChecked={option.IsSelected}
                key={index}
                label={option.Label}
                labelRight
                onChange={event => select(index, event.target.checked)}
              />
            ))}
          </div>
        ))}
      </div>
    );
  } else {
    const selectedIndex = options.findIndex(option => option.IsSelected);
    body = (
      <Select
        disabled={disabled}
        id={id}
        onChange={event => select(Number(event.target.value), true)}
        value={selectedIndex}
      >
        {selectedIndex < 0 && <option value={-1}>—</option>}
        {sections.map((section) => {
          const items = section.members.map(({ index, option }) => (
            <option
              disabled={option.IsDisabled || section.group.IsDisabled}
              key={index}
              value={index}
            >
              {option.Label}
            </option>
          ));
          return section.group.Label === ''
            ? items
            : <optgroup key={section.group.ID} label={section.group.Label}>{items}</optgroup>;
        })}
      </Select>
    );
  }

  return <ElementFrame element={element} path={path} htmlFor={id}>{body}</ElementFrame>;
};

export default SelectField;
