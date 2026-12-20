import { useState } from 'react';
import { mdiClose, mdiEyeOffOutline, mdiEyeOutline, mdiUndo } from '@mdi/js';
import { useToggle } from 'usehooks-ts';

import Input from '@/components/Input/Input';

import type { EndIcon } from '@/components/Input/Input';

type Props = {
  id: string;
  onChange: (value: string) => void;
  value: unknown;
  disabled?: boolean;
};

type Session = {
  /** A non-empty value from the server means a secret is stored. It is opaque: never shown or inspected. */
  original: unknown;
  /** Tells this field's own edits apart from a change that came from outside. */
  written: string | null;
};

const PasswordInput = ({ disabled, id, onChange, value }: Props) => {
  const [session, setSession] = useState<Session>({ original: value, written: null });
  const [showPassword, toggleShowPassword] = useToggle(false);

  const expected = session.written ?? session.original;
  const { original } = session;
  if (!Object.is(value, expected)) setSession({ original: value, written: null });

  const hasStored = typeof original === 'string' && original !== '';
  const isUnchanged = Object.is(value, original);
  const typedValue = !isUnchanged && typeof value === 'string' ? value : '';
  const hasTyped = typedValue !== '';

  const write = (next: string) => {
    setSession({ original, written: next });
    onChange(next);
  };

  let placeholder = '';
  if (hasStored && isUnchanged) placeholder = 'Unchanged (hidden)';
  else if (hasStored && !hasTyped) placeholder = 'Cleared when saved';

  const endIcons: EndIcon[] = [];
  if (hasTyped) {
    endIcons.push({
      icon: showPassword ? mdiEyeOffOutline : mdiEyeOutline,
      onClick: toggleShowPassword,
      tooltip: showPassword ? 'Hide' : 'Show',
    });
  }
  if (!disabled && hasStored && isUnchanged) {
    endIcons.push({ icon: mdiClose, onClick: () => write(''), tooltip: 'Clear the stored value' });
  } else if (!disabled && hasStored) {
    endIcons.push({ icon: mdiUndo, onClick: () => write(original), tooltip: 'Keep the stored value' });
  }

  return (
    <Input
      disabled={disabled}
      endIcons={endIcons}
      id={id}
      onChange={event => write(event.target.value)}
      placeholder={placeholder}
      type={showPassword && hasTyped ? 'text' : 'password'}
      value={typedValue}
    />
  );
};

export default PasswordInput;
