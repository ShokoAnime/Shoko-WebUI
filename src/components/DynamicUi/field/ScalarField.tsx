import cx from 'classnames';

import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import ElementFrame from '@/components/DynamicUi/field/ElementFrame';
import FieldLabel from '@/components/DynamicUi/field/FieldLabel';
import OptionsField from '@/components/DynamicUi/field/OptionsField';
import PasswordInput from '@/components/DynamicUi/field/PasswordInput';
import useElementOptions from '@/components/DynamicUi/useElementOptions';
import Checkbox from '@/components/Input/Checkbox';
import Input from '@/components/Input/Input';
import InputSmall from '@/components/Input/InputSmall';

import type { UiElementOfKindType } from '@/core/types/api/configuration';

type ScalarElement = UiElementOfKindType<'boolean' | 'float' | 'integer' | 'password' | 'string'>;

type Props = {
  disabled: boolean;
  element: ScalarElement;
  onChange: (value: unknown) => void;
  path: string;
  value: unknown;
};

const numberWidth = {
  full: 'w-full',
  large: 'w-full',
  normal: 'w-28',
  small: 'w-16',
};

const ScalarField = ({ disabled, element, onChange, path, value }: Props) => {
  const { configurationId } = useDynamicUiContext();
  const id = `dynamic-ui-${configurationId}-${path}`;
  const listsOptions = element.HasOptions && element.Kind !== 'boolean' && element.Kind !== 'password';
  const { error, options } = useElementOptions(path, listsOptions);

  if (listsOptions) {
    return (
      <OptionsField
        disabled={disabled}
        element={element}
        error={error}
        onChange={onChange}
        options={options}
        path={path}
        value={value}
      />
    );
  }

  if (element.Kind === 'boolean') {
    return (
      <ElementFrame element={element} path={path} inlineLabel>
        <Checkbox
          disabled={disabled}
          id={id}
          isChecked={value === true}
          label={<FieldLabel element={element} />}
          onChange={event => onChange(event.target.checked)}
          justify
        />
      </ElementFrame>
    );
  }

  if (element.Kind === 'password') {
    return (
      <ElementFrame element={element} path={path} htmlFor={id}>
        <PasswordInput disabled={disabled} id={id} onChange={onChange} value={value} />
      </ElementFrame>
    );
  }

  if (element.Kind === 'string') {
    const text = typeof value === 'string' ? value : '';
    return (
      <ElementFrame element={element} path={path} htmlFor={id}>
        {element.Size === 'small'
          ? (
            <InputSmall
              disabled={disabled}
              id={id}
              onChange={event => onChange(event.target.value)}
              type="text"
              value={text}
              className="w-full px-3 py-1"
            />
          )
          : (
            <Input
              disabled={disabled}
              id={id}
              onChange={event => onChange(event.target.value)}
              type="text"
              value={text}
            />
          )}
      </ElementFrame>
    );
  }

  const isFloat = element.Kind === 'float';
  const numeric = typeof value === 'number' ? value : 0;
  const handleNumber = (nextValue: number) => {
    if (Number.isNaN(nextValue)) onChange(element.IsNullable ? null : 0);
    else onChange(nextValue);
  };

  return (
    <ElementFrame element={element} path={path} htmlFor={id}>
      <InputSmall
        allowFloat={isFloat}
        disabled={disabled}
        id={id}
        max={element.Maximum ?? undefined}
        min={element.Minimum ?? undefined}
        onChange={event => handleNumber(event.target.valueAsNumber)}
        type="number"
        value={numeric}
        className={cx('px-3 py-1', numberWidth[element.Size])}
      />
    </ElementFrame>
  );
};

export default ScalarField;
