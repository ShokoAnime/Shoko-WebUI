import type { ChangeEventHandler, ReactNode } from 'react';
import { mdiChevronDown } from '@mdi/js';
import { Icon } from '@mdi/react';
import cx from 'classnames';

type Props = {
  id: string;
  value: string | number;
  onChange: ChangeEventHandler<HTMLSelectElement>;
  className?: string;
  children: ReactNode;
  label?: string;
  options?: ReactNode;
  disabled?: boolean;
  selectClassName?: string;
};

const Select = (props: Props) => {
  const {
    children,
    className,
    disabled,
    id,
    label,
    onChange,
    options,
    selectClassName,
    value,
  } = props;

  const showTitle = label ?? options ?? false;

  return (
    <div className={className ?? ''}>
      <label htmlFor={id}>
        {showTitle && (
          <div className="mb-3 flex items-center justify-between">
            {label && (
              <div className="font-semibold">
                {label}
              </div>
            )}
            {options}
          </div>
        )}
        <div className="relative w-auto">
          <select
            id={id}
            value={value}
            onChange={onChange}
            className={cx(
              'w-full appearance-none rounded-lg border border-panel-border bg-panel-input px-4 py-3 transition ease-in-out focus:shadow-none focus:ring-2 focus:ring-panel-icon-action focus:outline-hidden focus:ring-inset disabled:cursor-not-allowed disabled:opacity-65',
              selectClassName,
            )}
            disabled={disabled}
          >
            {children}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center py-2 pr-2 text-panel-icon">
            <Icon path={mdiChevronDown} size={1} />
          </div>
        </div>
      </label>
    </div>
  );
};

export default Select;
