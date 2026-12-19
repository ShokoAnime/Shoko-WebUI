import { useEffect, useEffectEvent, useState } from 'react';
import { useImmer } from 'use-immer';

import { detectShow, findMostCommonShowName } from '@/core/utilities/auto-match-logic';
import { AUTO_MATCH_EPISODE_ID, getSplitPercentageRange } from '@/core/utilities/releaseInfoHelpers';

import type { ReleaseGroupType, ReleaseInfoType } from '@/core/types/api/file';
import type { ManualLinkType, RangeFillType, TouchableField } from '@/core/types/utilities/link-files-with-providers';

type FormState = {
  selectedSeriesId?: number;
  selectedEpisodeIds: number[];
  rangeFill?: RangeFillType;
  percentageRanges: Record<number, { PercentageStart: number | '', PercentageEnd: number | '' }>;
  splitBetweenFiles: boolean;
  partOrder: number[];
  version: ReleaseInfoType['Version'] | '';
  isChaptered?: ReleaseInfoType['IsChaptered'];
  isCensored?: ReleaseInfoType['IsCensored'];
  isCreditless?: ReleaseInfoType['IsCreditless'];
  source: ReleaseInfoType['Source'] | '';
  comment: ReleaseInfoType['Comment'];
  group?: ReleaseGroupType;
};

const useReleaseInfoForm = (selectedLinks: ManualLinkType[], show: boolean) => {
  const isBulk = selectedLinks.length > 1;

  const [formState, setFormState] = useImmer<FormState>({
    selectedEpisodeIds: [],
    percentageRanges: {},
    splitBetweenFiles: false,
    partOrder: [],
    version: 1,
    source: 'Unknown',
    comment: '',
  });
  const [touchedFields, setTouchedFields] = useImmer<Set<TouchableField>>(new Set());
  const [hasDifferent, setHasDifferent] = useImmer({
    chaptered: false,
    censored: false,
    creditless: false,
    episodes: false,
    group: false,
    series: false,
  });
  const [initialSeriesName, setInitialSeriesName] = useState('');

  const initForm = useEffectEvent(() => {
    const first = selectedLinks[0]?.release;
    if (!first) return;

    setTouchedFields(new Set());

    const allSame = (selector: (release: ReleaseInfoType) => unknown) =>
      selectedLinks.every(link => selector(link.release) === selector(first));

    const hasMultipleSeries = isBulk && !allSame(link => link.CrossReferences[0]?.AnidbAnimeID);
    const initialSeriesId = hasMultipleSeries ? undefined : first.CrossReferences[0]?.AnidbAnimeID;

    setInitialSeriesName(
      initialSeriesId
        ? ''
        : findMostCommonShowName(selectedLinks.map(link => detectShow(link.file?.Locations?.[0]?.RelativePath))),
    );

    // Compare the full cross-reference set so pre-filled episode rows only
    // appear when every selected link shares the same episode links.
    const xrefSetKey = (release: ReleaseInfoType) =>
      release.CrossReferences.map(xref => xref.AnidbEpisodeID).toSorted((idA, idB) => idA - idB).join('|');
    const hasDifferentEpisodes = isBulk && !allSame(xrefSetKey);
    let initialEpisodeIds: number[] = [];
    if (initialSeriesId && !hasDifferentEpisodes) {
      initialEpisodeIds = first.CrossReferences.length
        ? first.CrossReferences.map(xref => xref.AnidbEpisodeID)
        : [AUTO_MATCH_EPISODE_ID];
    }

    // Parts are listed in their current order; the links are already sorted by path, which breaks the ties
    const sortedLinks = selectedLinks.toSorted((linkA, linkB) =>
      (linkA.release.CrossReferences[0]?.PercentageStart ?? 0)
      - (linkB.release.CrossReferences[0]?.PercentageStart ?? 0)
    );
    const partOrder = sortedLinks.map(link => link.id);
    // Start split only if that is what the files already are, so it never shows ranges they don't have
    const isSplit = isBulk && !hasDifferentEpisodes
      && sortedLinks.every((link, index) => {
        const range = getSplitPercentageRange(index, sortedLinks.length);
        return link.release.CrossReferences.length > 0
          && link.release.CrossReferences.every(xref =>
            xref.PercentageStart === range.PercentageStart && xref.PercentageEnd === range.PercentageEnd
          );
      });

    const hasDifferentSource = isBulk && !allSame(link => link.Source);
    const hasDifferentVersion = isBulk && !allSame(link => link.Version);
    const hasDifferentComment = isBulk && !allSame(link => link.Comment);
    const hasDifferentGroup = isBulk && !allSame(link => [link.Group?.Source, link.Group?.ID].join(':'));

    setHasDifferent({
      chaptered: isBulk && !allSame(link => link.IsChaptered),
      censored: isBulk && !allSame(link => link.IsCensored),
      creditless: isBulk && !allSame(link => link.IsCreditless),
      episodes: hasDifferentEpisodes,
      group: hasDifferentGroup,
      series: hasMultipleSeries,
    });

    setFormState({
      selectedSeriesId: initialSeriesId,
      selectedEpisodeIds: initialEpisodeIds,
      percentageRanges: Object.fromEntries(
        first.CrossReferences.map(xref => [
          xref.AnidbEpisodeID,
          { PercentageStart: xref.PercentageStart, PercentageEnd: xref.PercentageEnd },
        ]),
      ),
      splitBetweenFiles: isSplit,
      partOrder,
      version: hasDifferentVersion ? '' : first.Version,
      isChaptered: first.IsChaptered,
      isCensored: first.IsCensored,
      isCreditless: first.IsCreditless,
      source: hasDifferentSource ? '' : first.Source,
      comment: hasDifferentComment ? '' : (first.Comment ?? ''),
      group: hasDifferentGroup ? undefined : first.Group,
    });
  });

  useEffect(() => {
    if (!show) return;
    // oxlint-disable-next-line react/set-state-in-effect -- re-initialize the form whenever a different show is opened
    initForm();
  }, [show]);

  const markTouched = (field: TouchableField) => {
    setTouchedFields((draft) => {
      draft.add(field);
    });
  };

  return {
    formState,
    setFormState,
    touchedFields,
    markTouched,
    hasDifferent,
    setHasDifferent,
    initialSeriesName,
    setInitialSeriesName,
  };
};

export default useReleaseInfoForm;
