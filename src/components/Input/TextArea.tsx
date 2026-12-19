import type { ChangeEventHandler } from 'react';

type Props = {
  id: string;
  value: string;
  onChange: ChangeEventHandler<HTMLTextAreaElement>;
  disabled?: boolean;
  placeholder?: string;
  rows?: number;
};

const TextArea = ({ disabled, id, onChange, placeholder, rows = 4, value }: Props) => (
  <textarea
    className="w-full resize-y appearance-none rounded-lg border border-panel-border bg-panel-input px-4 py-3 transition ease-in-out focus:shadow-none focus:ring-2 focus:ring-panel-icon-action focus:outline-hidden focus:ring-inset disabled:cursor-not-allowed disabled:opacity-65"
    disabled={disabled}
    id={id}
    onChange={onChange}
    placeholder={placeholder ?? ''}
    rows={rows}
    value={value}
  />
);

export default TextArea;
