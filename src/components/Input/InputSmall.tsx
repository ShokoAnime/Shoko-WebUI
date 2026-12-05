import type { ChangeEvent, ChangeEventHandler, KeyboardEventHandler, ReactNode } from 'react';

import toast from '@/core/toast';

type Props = {
  id: string;
  type: string;
  placeholder?: string;
  value: string | number;
  onChange: ChangeEventHandler<HTMLInputElement>;
  onKeyUp?: KeyboardEventHandler<HTMLInputElement>;
  className?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  autoComplete?: string;
  suffixes?: ReactNode;
  min?: number;
  max?: number;
  // Number inputs are integer-only by default; set this to allow decimal values.
  allowFloat?: boolean;
};

const InputSmall = (props: Props) => {
  const {
    allowFloat,
    autoComplete,
    autoFocus,
    className,
    disabled,
    id,
    max,
    min,
    onChange,
    onKeyUp,
    placeholder,
    suffixes,
    type,
    value,
  } = props;

  // The value is rewritten on the input itself: callers also read `id`, `type`, etc. from the
  // target, and those accessors throw on a copy of a DOM element.
  const changeWithValue = (event: ChangeEvent<HTMLInputElement>, nextValue: number) => {
    const input = event.target;
    input.value = nextValue.toString();
    onChange(event);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (type !== 'number') {
      onChange(event);
      return;
    }

    const { valueAsNumber } = event.target;
    if (!Number.isFinite(valueAsNumber)) {
      onChange(event);
      return;
    }

    // Trim decimals to keep number inputs integer-only; callers can opt out with allowFloat.
    const nextValue = allowFloat ? valueAsNumber : Math.trunc(valueAsNumber);

    if (max !== undefined && nextValue > max) {
      toast.info(`Value cannot be greater than ${max}!`);
      changeWithValue(event, max);
      return;
    }

    if (min !== undefined && nextValue < min) {
      toast.info(`Value cannot be less than ${min}!`);
      changeWithValue(event, min);
      return;
    }

    if (nextValue !== valueAsNumber) {
      changeWithValue(event, nextValue);
      return;
    }

    onChange(event);
  };

  return (
    <>
      <input
        className={`${className} h-8 appearance-none rounded-lg border border-panel-border bg-panel-input text-sm transition ease-in-out focus:shadow-none focus:ring-2 focus:ring-panel-icon-action focus:outline-hidden focus:ring-inset`}
        id={id}
        type={type}
        placeholder={placeholder ?? ''}
        value={value}
        onChange={handleChange}
        onKeyUp={onKeyUp}
        autoFocus={autoFocus}
        disabled={disabled}
        autoComplete={autoComplete ?? 'on'}
        min={min}
        max={max}
      />

      {suffixes}
    </>
  );
};

export default InputSmall;
