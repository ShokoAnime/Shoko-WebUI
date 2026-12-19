import { Fragment } from 'react';
import cx from 'classnames';

type Props<T extends string> = {
  options: readonly { label: string, value: T }[];
  active: T;
  onChange: (value: T) => void;
};

/** Plain text choices, styled like the tabs in a utility's title. */
const TextToggle = <T extends string>({ active, onChange, options }: Props<T>) => (
  <div className="flex items-center gap-x-2">
    {options.map((option, index) => (
      <Fragment key={option.value}>
        {index > 0 && <div>|</div>}
        <button
          type="button"
          className={cx(
            'font-semibold',
            option.value === active ? 'text-panel-text-primary' : 'transition-colors hover:text-panel-text-primary',
          )}
          aria-pressed={option.value === active}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      </Fragment>
    ))}
  </div>
);

export default TextToggle;
