import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import ElementFrame from '@/components/DynamicUi/field/ElementFrame';
import OptionsField from '@/components/DynamicUi/field/OptionsField';
import useElementOptions from '@/components/DynamicUi/useElementOptions';
import Select from '@/components/Input/Select';
import { findEnumMember, getEnumChoices } from '@/core/utilities/dynamicForm';

import type { UiElementOfKindType } from '@/core/types/api/configuration';

type Props = {
  disabled: boolean;
  element: UiElementOfKindType<'enum'>;
  onChange: (value: unknown) => void;
  path: string;
  value: unknown;
};

const EnumField = ({ disabled, element, onChange, path, value }: Props) => {
  const { configurationId } = useDynamicUiContext();
  const id = `dynamic-ui-${configurationId}-${path}`;

  const { error, options } = useElementOptions(path, element.HasOptions);
  const current = findEnumMember(element.Values, value);

  if (element.HasOptions) {
    return (
      <OptionsField
        disabled={disabled}
        element={element}
        error={error}
        onChange={onChange}
        options={options}
        path={path}
        value={current?.Value ?? value}
      />
    );
  }

  const choices = getEnumChoices(element.Values, element.DeniedValues, current?.Value);
  // A stored value no member stands for stays visible rather than silently turning into the first option.
  const unlisted = typeof value === 'string' && value !== '' && !current ? value : null;
  const showEmpty = unlisted === null && (element.IsNullable || current === undefined);

  return (
    <ElementFrame element={element} path={path} htmlFor={id}>
      <Select
        disabled={disabled}
        id={id}
        onChange={event => onChange(event.target.value === '' ? null : event.target.value)}
        value={current?.Value ?? unlisted ?? ''}
      >
        {showEmpty && <option value="">—</option>}
        {unlisted !== null && <option value={unlisted}>{unlisted}</option>}
        {choices.map(choice => (
          <option key={choice.Value} value={choice.Value}>
            {choice.Title}
          </option>
        ))}
      </Select>
    </ElementFrame>
  );
};

export default EnumField;
