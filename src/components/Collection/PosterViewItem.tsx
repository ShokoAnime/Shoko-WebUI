import { Link } from 'react-router';
import { mdiCheckboxMarkedCircleOutline, mdiFileDocumentRemoveOutline, mdiPencilCircleOutline } from '@mdi/js';
import { Icon } from '@mdi/react';
import { reduce } from 'lodash';

import BackgroundImagePlaceholderDiv from '@/components/BackgroundImagePlaceholderDiv';
import CompanionPlayButton from '@/components/Companion/CompanionPlayButton';
import Button from '@/components/Input/Button';
import { useSettingsQuery } from '@/core/react-query/settings/queries';
import { getMainPoster } from '@/core/util';
import useEditGroupCallback from '@/hooks/collection/useEditGroupCallback';
import useEditSeriesCallback from '@/hooks/collection/useEditSeriesCallback';
import useRouteLink from '@/hooks/collection/useRouteLink';

import type { CollectionGroupType } from '@/core/types/api/collection';
import type { SeriesType } from '@/core/types/api/series';

type Props = {
  item: CollectionGroupType | SeriesType;
  isSeries?: boolean;
};

const PosterViewItem = ({ isSeries = false, item }: Props) => {
  const settings = useSettingsQuery().data;
  const { showEpisodeCount, showGroupIndicator, showUnwatchedCount } = settings.WebUI_Settings.collection.poster;

  const mainPoster = getMainPoster(item);
  const episodeCount = item.Sizes.Local.Episodes + item.Sizes.Local.Specials + item.Sizes.Local.Others;
  const unwatchedCount = Math.max(
    episodeCount - item.Sizes.Watched.Episodes - item.Sizes.Watched.Specials - item.Sizes.Watched.Others,
    0,
  );
  let groupCount = 0;

  if (!isSeries) {
    groupCount = reduce((item as CollectionGroupType).Sizes.SeriesTypes, (count, value) => count + value, 0);
  }

  const routeLink = useRouteLink(item);
  const editSeriesModalCallback = useEditSeriesCallback(item);
  const editGroupModalCallback = useEditGroupCallback(item);
  const playSeriesId = isSeries
    ? item.IDs.ID
    : ((item as CollectionGroupType).IDs.DefaultSeries ?? (item as CollectionGroupType).IDs.MainSeries);

  return (
    <div
      className="flex shrink-0 flex-col content-center gap-y-3"
      style={{ width: '12.938rem' }}
    >
      <Link to={routeLink}>
        <BackgroundImagePlaceholderDiv
          image={mainPoster}
          className="group h-76 rounded-lg border border-panel-border drop-shadow-md"
          hidePlaceholderOnHover
          zoomOnHover
        >
          {showUnwatchedCount && (
            <div className="absolute top-0 right-0 z-10 flex min-w-12 justify-center rounded-bl-md bg-panel-background-overlay p-3 font-semibold">
              {unwatchedCount || (episodeCount
                ? (
                  <Icon
                    data-tooltip-id="tooltip"
                    data-tooltip-content="All files have been watched"
                    path={mdiCheckboxMarkedCircleOutline}
                    size={1}
                    className="text-panel-icon-important"
                  />
                )
                : (
                  <Icon
                    data-tooltip-id="tooltip"
                    data-tooltip-content="Series does not have files"
                    path={mdiFileDocumentRemoveOutline}
                    size={1}
                    className="text-panel-icon-warning"
                  />
                ))}
            </div>
          )}
          <div className="pointer-events-none z-10 flex h-full bg-panel-background-poster-overlay p-3 opacity-0 transition-opacity group-hover:pointer-events-auto group-hover:opacity-100">
            <Button
              className="pointer-events-auto h-fit"
              onClick={(isSeries || item.Size === 1) ? editSeriesModalCallback : editGroupModalCallback}
              tooltip={(isSeries || item.Size === 1) ? 'Edit Series' : 'Edit Group'}
            >
              <Icon path={mdiPencilCircleOutline} size="2rem" />
            </Button>
            {episodeCount > 0 && (
              <div className="absolute top-1/2 left-1/2 -translate-1/2">
                <CompanionPlayButton shokoSeriesId={playSeriesId} />
              </div>
            )}
          </div>
          {showGroupIndicator && !isSeries && groupCount > 1 && (
            <div className="absolute bottom-4 left-3 flex w-[90%] justify-center rounded-lg bg-panel-background-overlay py-2 text-sm font-semibold text-panel-text opacity-100 transition-opacity group-hover:opacity-0">
              {groupCount}
              &nbsp;Series
            </div>
          )}
        </BackgroundImagePlaceholderDiv>
      </Link>
      <div>
        <p className="line-clamp-1 text-center text-sm font-semibold text-ellipsis">
          <Link
            to={routeLink}
            className="transition-colors hover:text-panel-text-primary"
            data-tooltip-id="tooltip"
            data-tooltip-content={item.Name}
          >
            {item.Name}
          </Link>
        </p>
        {showEpisodeCount && (
          <p
            className="line-clamp-1 text-center text-sm font-semibold text-ellipsis opacity-65"
            title={`${episodeCount.toString()} Episodes`}
          >
            {episodeCount}
            &nbsp;Episodes
          </p>
        )}
      </div>
    </div>
  );
};

export default PosterViewItem;
