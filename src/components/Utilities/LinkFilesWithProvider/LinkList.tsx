import { useRef } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import cx from 'classnames';

import LinkCard from './LinkCard';
import LinkGroupHeader from './LinkGroupHeader';
import LinkRow from './LinkRow';
import LinkTableHeader from './LinkTableHeader';

import type { AniDBEpisodeType } from '@/core/types/api/episode';
import type { AniDBSeriesType } from '@/core/types/api/series';
import type { WebUISettingsType } from '@/core/types/api/settings';
import type { LinkGroupItemType } from '@/core/utilities/groupLinksBySeries';

type Props = WebUISettingsType['linkWithProviders'] & {
  items: LinkGroupItemType[];
  series: Record<number, AniDBSeriesType | undefined>;
  episodes: Record<number, AniDBEpisodeType | undefined>;
  isLoading: boolean;
  rowSelection: Record<number, boolean>;
  /** `index` counts file rows only, headers excluded. */
  onSelect: (event: KeyboardEvent<HTMLDivElement> | MouseEvent<HTMLDivElement>, index: number) => void;
};

const LinkList = ({ episodes, isLoading, items, onSelect, order, rowSelection, series, view }: Props) => {
  const isCompact = view === 'compact';
  const rowIndexes = new Map(
    items.flatMap(item => (item.kind === 'row' ? [item.link.id] : [])).map((id, index) => [id, index]),
  );

  const scrollRef = useRef<HTMLDivElement>(null);
  // oxlint-disable-next-line react/incompatible-library -- @tanstack/react-virtual attaches refs during render, which is incompatible with the React Compiler
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => scrollRef.current,
    // The view is part of the key, or heights measured in one would be reused in the other.
    // So is the kind, as a link ID can equal a series ID.
    getItemKey: (index) => {
      const item = items[index];
      return `${view}-${item.kind}-${item.kind === 'row' ? item.link.id : item.key}`;
    },
    estimateSize: () => (isCompact ? 33 : 209),
    overscan: isCompact ? 15 : 5,
    gap: isCompact ? 0 : 16,
  });

  return (
    <div className="flex min-w-0 grow flex-col">
      {isCompact && (
        // Reserves the same scrollbar space as the list, so the columns line up
        <div className="scrollbar-gutter-stable overflow-hidden pr-4">
          <LinkTableHeader order={order} />
        </div>
      )}
      <div
        className={cx('grow basis-0 overflow-y-auto pr-4', isCompact && 'scrollbar-gutter-stable')}
        ref={scrollRef}
      >
        <div className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
          {virtualizer.getVirtualItems().map((virtualItem) => {
            const item = items[virtualItem.index];
            const rowIndex = item.kind === 'row' ? rowIndexes.get(item.link.id)! : 0;

            return (
              <div
                key={virtualItem.key}
                className="absolute top-0 left-0 w-full"
                data-index={virtualItem.index}
                style={{ transform: `translateY(${virtualItem.start}px)` }}
                ref={virtualizer.measureElement}
              >
                {item.kind === 'header' && <LinkGroupHeader title={item.title} year={item.year} count={item.count} />}
                {item.kind === 'row' && !isCompact && (
                  <LinkCard
                    link={item.link}
                    toggleSelect={event => onSelect(event, rowIndex)}
                    selected={rowSelection[item.link.id]}
                  />
                )}
                {item.kind === 'row' && isCompact && (
                  <LinkRow
                    link={item.link}
                    order={order}
                    series={series}
                    episodes={episodes}
                    isLoading={isLoading}
                    selected={rowSelection[item.link.id]}
                    striped={rowIndex % 2 === 1}
                    toggleSelect={event => onSelect(event, rowIndex)}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LinkList;
