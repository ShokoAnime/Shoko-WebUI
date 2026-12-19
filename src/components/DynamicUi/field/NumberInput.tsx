import cx from 'classnames';
import { clamp } from 'lodash';

import InputSmall from '@/components/Input/InputSmall';
import toast from '@/core/toast';
import { parseNumberText } from '@/core/utilities/dynamicForm';
import useSyncedState from '@/hooks/useSyncedState';

import type { UiElementOfKindType } from '@/core/types/api/configuration';

type Props = {
  disabled: boolean;
  element: UiElementOfKindType<'float' | 'integer'>;
  id: string;
  onChange: (value: number | null) => void;
  value: unknown;
};

const numberWidth = {
  full: 'w-full',
  large: 'w-full',
  normal: 'w-28',
  small: 'w-16',
};

const toText = (value: unknown) => (typeof value === 'number' ? String(value) : '');

const NumberInput = ({ disabled, element, id, onChange, value }: Props) => {
  const isFloat = element.Kind === 'float';
  // The text is kept as typed, and only replaced when the value changes to something it does not say.
  const [text, setText] = useSyncedState<unknown, string>(value, (next, previous) => (
    previous !== undefined && (parseNumberText(previous, isFloat) ?? null) === next ? previous : toText(next)
  ));

  const handleChange = (next: string) => {
    setText(next);
    const parsed = parseNumberText(next, isFloat);
    if (parsed !== undefined) onChange(parsed);
    else if (next === '' && element.IsNullable) onChange(null);
  };

  // Limits wait for the field to be left: with a minimum of 30, the `6` of `60` is not a mistake.
  const handleBlur = () => {
    const parsed = parseNumberText(text, isFloat);
    if (parsed === undefined) {
      setText(toText(value));
      return;
    }

    const { Maximum: max, Minimum: min } = element;
    const limited = clamp(parsed, min ?? -Infinity, max ?? Infinity);
    if (limited !== parsed) {
      toast.info(limited === min ? `Value cannot be less than ${min}!` : `Value cannot be greater than ${max}!`);
      onChange(limited);
    }
    setText(String(limited));
  };

  return (
    <InputSmall
      disabled={disabled}
      id={id}
      max={element.Maximum ?? undefined}
      min={element.Minimum ?? undefined}
      onBlur={handleBlur}
      onChange={event => handleChange(event.target.value)}
      type="number"
      value={text}
      className={cx('px-3 py-1', numberWidth[element.Size])}
      keepTypedValue
    />
  );
};

export default NumberInput;
