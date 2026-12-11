import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import ElementFrame from '@/components/DynamicUi/field/ElementFrame';
import FieldErrors from '@/components/DynamicUi/field/FieldErrors';
import Select from '@/components/Input/Select';
import { findOptionIndex, getOptionText } from '@/core/utilities/dynamicForm';

import type { UiElementType, UiOptionType } from '@/core/types/api/configuration';

type Props = {
  disabled: boolean;
  element: UiElementType;
  error: string[] | null;
  onChange: (value: unknown) => void;
  options: UiOptionType[] | undefined;
  path: string;
  value: unknown;
};

const OptionsField = ({ disabled, element, error, onChange, options, path, value }: Props) => {
  const { configurationId } = useDynamicUiContext();
  const id = `dynamic-ui-${configurationId}-${path}`;

  const hasValue = value !== null && value !== undefined && value !== '';
  const selectedIndex = options && hasValue ? findOptionIndex(options, value) : -1;
  // A stored value the server no longer lists stays visible instead of silently becoming another choice.
  const unlisted = hasValue && selectedIndex < 0 ? getOptionText(value) : null;
  const showEmpty = !hasValue && (element.IsNullable || !element.IsRequired || !options);

  return (
    <ElementFrame element={element} path={path} htmlFor={id}>
      <Select
        disabled={disabled || !options}
        id={id}
        onChange={(event) => {
          if (event.target.value === '') onChange(null);
          else if (options?.[Number(event.target.value)]) onChange(options[Number(event.target.value)].Value);
        }}
        value={selectedIndex >= 0 ? String(selectedIndex) : (unlisted ?? '')}
      >
        {showEmpty && <option value="">—</option>}
        {unlisted !== null && <option value={unlisted}>{unlisted}</option>}
        {options?.map((option, index) => (
          // oxlint-disable-next-line react/no-array-index-key -- option values are not guaranteed to be unique text
          <option key={index} value={index}>{option.Label}</option>
        ))}
      </Select>
      {error && <FieldErrors messages={error} />}
    </ElementFrame>
  );
};

export default OptionsField;
