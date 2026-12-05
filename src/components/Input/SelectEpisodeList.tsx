import { Fragment, useState } from 'react';
import type { ChangeEvent, KeyboardEvent } from 'react';
import { Listbox, ListboxButton, ListboxOption, ListboxOptions, Transition } from '@headlessui/react';
import { mdiChevronDown, mdiChevronUp, mdiMagnify } from '@mdi/js';
import { Icon } from '@mdi/react';
import cx from 'classnames';
import { find, toInteger } from 'lodash';

import { getEpisodePrefix } from '@/core/utilities/getEpisodePrefix';

import Input from './Input';

import type { EpisodeTypeValues } from '@/core/types/api/episode';

type Option = {
  label: string;
  value: number;
  type: EpisodeTypeValues;
  number?: number;
  AirDate: string;
  disabled?: boolean;
};

// Fallback for when the current value doesn't match any option; must be a stable
// reference since it feeds Headless UI's controlled Listbox value.
const EMPTY_OPTION = {} as Option;

type Props = {
  options: Option[];
  value: number;
  onChange: (optionValue: number) => void;
  disabled?: boolean;
  rowIdx: number;
  standalone?: boolean;
};

const SelectOption = ({ option }: { option: Option }) => (
  <ListboxOption
    value={option}
    disabled={option.disabled}
    className="group relative cursor-pointer px-2 py-0.5 text-panel-text transition-colors select-none data-disabled:cursor-auto data-disabled:opacity-60 data-focus:text-panel-text-primary"
  >
    <div className="flex items-center justify-between">
      <div className="flex grow truncate">
        <div className="w-10 shrink-0 text-panel-text-important">
          {option.number != null && getEpisodePrefix(option.type) + option.number}
        </div>
        |
        <div className="ml-2">{option.label}</div>
      </div>
      <div>{option.AirDate}</div>
    </div>
  </ListboxOption>
);

const SelectButton = (
  { open, rowIdx, selected, standalone }: {
    open: boolean;
    rowIdx: number;
    selected: Option;
    standalone?: boolean;
  },
) => (
  <ListboxButton
    className={cx(
      'relative size-full rounded-lg border border-panel-border px-4 py-2 text-left transition-colors focus:border-panel-text-primary focus:outline-hidden data-open:border-panel-text-primary',
      standalone && 'bg-panel-input',
      !standalone && (rowIdx % 2 === 0 ? 'bg-panel-background' : 'bg-panel-background-alt'),
    )}
  >
    <div className="flex items-center truncate">
      {/* Each text has its own element: React throws on bare text that a page translator has replaced. */}
      {!selected?.label ? <span>Select episode</span> : (
        <>
          {selected.number != null && (
            <>
              <span className="font-semibold text-panel-text-important">{selected.number}</span>
              <span>&nbsp;-&nbsp;</span>
            </>
          )}
          <span>{selected.label}</span>
          {selected?.type !== 'Episode' && (
            <span className="mx-2 rounded-lg border border-panel-border bg-panel-background px-1 py-0.5 text-sm text-panel-text">
              {selected.type}
            </span>
          )}
        </>
      )}
    </div>
    <div className="absolute inset-y-0 right-0 ml-3 flex items-center pr-2">
      <Icon path={open ? mdiChevronUp : mdiChevronDown} size={1} />
    </div>
  </ListboxButton>
);

const SelectEpisodeList = ({ disabled = false, onChange, options, rowIdx, standalone, value }: Props) => {
  const [epFilter, setEpFilter] = useState('');
  const selected = find(options, ['value', value]) ?? EMPTY_OPTION;

  const handleEpFilter = (event: ChangeEvent<HTMLInputElement>) => setEpFilter(event.target.value);

  // Headless UI throws errors if keypresses bubble sepcifically space is treated as select item and causes errors if list is filtered to empty
  const suppressKeydown = (event: KeyboardEvent<HTMLInputElement>) => {
    event.stopPropagation();
  };

  const selectOption = (selectedOption: Option) => {
    onChange(selectedOption?.value ?? 0);
  };

  return (
    <Listbox
      disabled={disabled}
      value={selected}
      onChange={selectOption}
      as="div"
      className="h-full"
    >
      {({ open }) => (
        <>
          <SelectButton open={open} rowIdx={rowIdx} selected={selected} standalone={standalone} />

          <Transition
            enter="transition-opacity"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <ListboxOptions
              anchor={{
                to: 'bottom',
                padding: '1rem',
                gap: '0.25rem',
              }}
              className="z-110 w-(--button-width) origin-top rounded-lg bg-panel-background transition [--anchor-max-height:24rem] focus:outline-hidden"
            >
              <Input
                autoFocus
                className="grow"
                id="epFilter"
                type="text"
                value={epFilter}
                onChange={handleEpFilter}
                onKeyDown={suppressKeydown}
                inputClassName="py-4 px-3"
                startIcon={mdiMagnify}
                placeholder="Filter by Episode Number or Name..."
              />

              {/* 4rem below is to account for height of the input component */}
              <div className="mt-1 h-[calc(var(--anchor-max-height)-4rem)] overflow-y-auto rounded-lg border border-panel-border bg-panel-input p-4">
                {options.map((item, idx) => (
                  <Fragment key={`listbox-item-${item.value}`}>
                    {idx !== 0 && item.type !== options[idx - 1].type && (
                      <div className="my-3 h-0.5 border border-panel-border bg-panel-background-alt" />
                    )}
                    {(epFilter === ''
                      || (toInteger(epFilter) > 0
                        ? item.number === toInteger(epFilter)
                        : item.label.toLowerCase().includes(epFilter.toLowerCase()))) && <SelectOption option={item} />}
                  </Fragment>
                ))}
              </div>
            </ListboxOptions>
          </Transition>
        </>
      )}
    </Listbox>
  );
};

export default SelectEpisodeList;
