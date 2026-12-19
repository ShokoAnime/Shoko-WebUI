import { useState } from 'react';

import groupLinksBySeries, { refreshLinkItems } from '@/core/utilities/groupLinksBySeries';
import useLinkSeriesData from '@/hooks/utilities/useLinkSeriesData';

import type { WebUISettingsType } from '@/core/types/api/settings';
import type { ManualLinkType } from '@/core/types/utilities/link-files-with-providers';
import type { LinkGroupItemType } from '@/core/utilities/groupLinksBySeries';

type ViewSettings = WebUISettingsType['linkWithProviders'];

const getSignature = (items: LinkGroupItemType[]) =>
  items.map(item => (item.kind === 'header' ? `${item.key}:${item.title}:${item.year}` : item.link.id)).join('|');

/** What Link With Providers lists, in the order it is shown. */
const useLinkRows = (linksDict: Record<number, ManualLinkType>, { order, view }: ViewSettings) => {
  const links = Object.values(linksDict);
  const isGrouped = view === 'compact' && order === 'series';
  const { episodes, isLoading, series } = useLinkSeriesData(links, view === 'compact');

  // Rows stay where they are while results are still coming in, so they don't move under the pointer
  const isSettled = !isLoading && !links.some(link => link.state === 'searching' || link.state === 'fetching');
  const [arrangement, setArrangement] = useState<LinkGroupItemType[]>([]);
  const grouped = isGrouped && isSettled ? groupLinksBySeries(links, series, episodes) : undefined;
  if (grouped && getSignature(grouped) !== getSignature(arrangement)) setArrangement(grouped);

  let items: LinkGroupItemType[] = links.map(link => ({ kind: 'row', link }));
  if (isGrouped) {
    if (grouped) items = grouped;
    else if (arrangement.length) items = refreshLinkItems(arrangement, linksDict);
  }
  const orderedLinks = items.flatMap(item => (item.kind === 'row' ? [item.link] : []));

  return { episodes, isLoading, items, orderedLinks, series };
};

export default useLinkRows;
