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
  /** What the server sent. A non-empty one means a secret is stored; it is never read, shown or compared by shape. */
  original: unknown;
  /** The last value this field wrote itself, to tell its own edits from a change that came from outside. */
  written: string | null;
};

/**
 * A secret. The server's stored-secret placeholder is opaque: it is never shown and goes back as it came unless the
 * user types, so the server keeps the secret. Cleared, an empty string goes back, which clears it.
 */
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
  if (hasStored && isUnchanged) {
    endIcons.push({ icon: mdiClose, onClick: () => write(''), tooltip: 'Clear the stored value' });
  } else if (hasStored) {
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
