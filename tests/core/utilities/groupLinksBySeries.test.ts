import { describe, expect, it } from 'vitest';

import groupLinksBySeries, { refreshLinkItems } from '@/core/utilities/groupLinksBySeries';

import type { EpisodeTypeValues } from '@/core/types/api/episode';
import type { ManualLinkType } from '@/core/types/utilities/link-files-with-providers';
import type { LinkGroupItemType } from '@/core/utilities/groupLinksBySeries';

// Only the id and the cross-references matter to the grouping
const link = (id: number, ...xrefs: [episodeId: number, seriesId?: number][]) => ({
  id,
  release: {
    CrossReferences: xrefs.map(([AnidbEpisodeID, AnidbAnimeID]) => ({ AnidbEpisodeID, AnidbAnimeID })),
  },
} as unknown as ManualLinkType);

const episode = (Type: EpisodeTypeValues, EpisodeNumber: number) => ({ Type, EpisodeNumber });

const series = {
  1: { Title: 'beta', AirDate: '2019-04-01' },
  2: { Title: 'Alpha', AirDate: null },
};

const episodes = {
  11: episode('Episode', 1),
  12: episode('Episode', 2),
  19: episode('Episode', 10),
  13: episode('Special', 1),
  14: episode('Credits', 1),
  21: episode('Episode', 1),
};

const summarize = (items: LinkGroupItemType[]) =>
  items.map(item => (item.kind === 'header' ? item.title : item.link.id));

describe('groupLinksBySeries', () => {
  it('returns nothing for no links', () => {
    expect(groupLinksBySeries([], series, episodes)).toEqual([]);
  });

  it('orders series by title, ignoring case, and reports year and count', () => {
    const result = groupLinksBySeries([link(1, [11, 1]), link(2, [21, 2])], series, episodes);

    expect(summarize(result)).toEqual(['Alpha', 2, 'beta', 1]);
    expect(result[2]).toEqual({ kind: 'header', key: '1', title: 'beta', year: '2019', count: 1 });
  });

  it('puts normal episodes by number before specials and other types', () => {
    const links = [link(1, [14, 1]), link(2, [13, 1]), link(3, [19, 1]), link(4, [12, 1])];

    expect(summarize(groupLinksBySeries(links, series, episodes))).toEqual(['beta', 4, 3, 2, 1]);
  });

  it('keeps filename order for files of the same episode', () => {
    const links = [link(2, [11, 1]), link(1, [11, 1])];

    expect(summarize(groupLinksBySeries(links, series, episodes))).toEqual(['beta', 2, 1]);
  });

  it('sorts a multi-episode file by its earliest episode', () => {
    const links = [link(1, [12, 1]), link(2, [19, 1], [11, 1])];

    expect(summarize(groupLinksBySeries(links, series, episodes))).toEqual(['beta', 2, 1]);
  });

  it('lists a file spanning several series once, under the first', () => {
    const result = groupLinksBySeries([link(1, [11, 1], [21, 2])], series, episodes);

    expect(summarize(result)).toEqual(['beta', 1]);
  });

  it('puts unlinked files first, then files without a series ID', () => {
    const links = [link(1, [21, 2]), link(2, [11]), link(3)];

    expect(summarize(groupLinksBySeries(links, series, episodes))).toEqual([
      'Not linked yet',
      3,
      'Unknown series',
      2,
      'Alpha',
      1,
    ]);
  });

  it('copes with series and episodes that are not loaded', () => {
    const links = [link(1, [99, 3]), link(2, [98, 3]), link(3, [11, 3])];

    expect(summarize(groupLinksBySeries(links, {}, episodes))).toEqual(['AniDB 3', 3, 1, 2]);
  });
});

describe('refreshLinkItems', () => {
  const links = [link(1, [11, 1]), link(2, [12, 1]), link(3, [21, 2])];
  const arrangement = groupLinksBySeries(links, series, episodes);

  it('keeps rows in place when their links change', () => {
    const current = { 1: link(1, [21, 2]), 2: links[1], 3: links[2] };
    const result = refreshLinkItems(arrangement, current);

    expect(summarize(result)).toEqual(['Alpha', 3, 'beta', 1, 2]);
    expect(result[3]).toEqual({ kind: 'row', link: current[1] });
  });

  it('drops removed files and empty groups, and recounts', () => {
    const result = refreshLinkItems(arrangement, { 2: links[1] });

    expect(summarize(result)).toEqual(['beta', 2]);
    expect(result[0]).toMatchObject({ count: 1 });
  });
});
