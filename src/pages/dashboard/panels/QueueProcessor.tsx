import { useMemo } from 'react';
import { mdiCloseCircleOutline, mdiPauseCircleOutline, mdiPlayCircleOutline, mdiProgressClock } from '@mdi/js';
import { Icon } from '@mdi/react';
import { map, uniqBy } from 'lodash';

import Button from '@/components/Input/Button';
import ShokoPanel from '@/components/Panels/ShokoPanel';
import {
  useQueueClearMutation,
  useQueuePauseMutation,
  useQueueResumeMutation,
} from '@/core/react-query/queue/mutations';
import { useQueueItemsQuery } from '@/core/react-query/queue/queries';
import { useSelector } from '@/core/store';
import { formatDate } from '@/core/util';

import type { QueueItemType } from '@/core/signalr/types';

const Options = () => {
  const queue = useSelector(state => state.mainpage.queueStatus);

  const { mutate: clearQueue } = useQueueClearMutation();
  const { mutate: pauseQueue } = useQueuePauseMutation();
  const { mutate: resumeQueue } = useQueueResumeMutation();

  const handleResume = () => resumeQueue();
  const handlePause = () => pauseQueue();
  const handleClear = () => clearQueue();

  return (
    <div className="flex gap-x-2">
      {queue.Running
        ? (
          <Button onClick={handlePause} tooltip="Pause All">
            <Icon className="text-panel-icon-action" path={mdiPauseCircleOutline} size={1} />
          </Button>
        )
        : (
          <Button onClick={handleResume} tooltip="Resume All">
            <Icon className="text-panel-icon-action" path={mdiPlayCircleOutline} size={1} />
          </Button>
        )}
      <Button onClick={handleClear} tooltip="Clear All">
        <Icon className="text-panel-icon-action" path={mdiCloseCircleOutline} size={1} />
      </Button>
    </div>
  );
};

const Title = () => {
  const queue = useSelector(state => state.mainpage.queueStatus);

  return (
    <div className="flex items-center">
      Queue Processor |&nbsp;
      <div>
        <span className="text-panel-text-important">{queue.CurrentlyExecuting.length}</span>
        &nbsp;/&nbsp;
        <span className="text-panel-text-important">{queue.ThreadCount}</span>
        &nbsp;Workers
      </div>
      &nbsp;|&nbsp;
      <div>
        <span className="text-panel-text-important">{queue.TotalCount}</span>
        &nbsp;Tasks
      </div>
      {!queue.Running && (
        <>
          <span>&nbsp;|&nbsp;</span>
          <div className="text-panel-text-important">
            Paused
          </div>
        </>
      )}
    </div>
  );
};

const QueueItem = ({ item }: { item: QueueItemType }) => (
  <div className="mr-3 flex items-center justify-between gap-x-2 rounded-md p-3 even:bg-panel-background-alt">
    <div className="flex flex-col gap-y-1 break-all">
      {/* Changing text gets its own element: React throws on bare text that a page translator has replaced. */}
      <span className="text-sm opacity-65">
        <span>{item.IsRunning ? item.Title : item.Type}</span>
        {item.StartTime && <span>{` | ${formatDate(item.StartTime, 'MMMM DD YYYY, HH:mm')}`}</span>}
      </span>
      <span>{map(item.Details, (value, key) => `${key}: ${value}`).join(', ')}</span>
    </div>
    {item.IsRunning && <Icon path={mdiProgressClock} size={1} className="shrink-0 text-panel-text-primary" />}
  </div>
);

const QueueItems = () => { // This is a separate component so that the whole ShokoPanel doesn't re-render on queue items change
  const currentlyExecuting = useSelector(state => state.mainpage.queueStatus.CurrentlyExecuting);
  const queueItemsQuery = useQueueItemsQuery({ pageSize: 100, showAll: true });
  const list = useMemo(() => {
    if (!queueItemsQuery.data?.Total) return currentlyExecuting;
    const data = queueItemsQuery.data.List.filter(item => !item.IsRunning);
    return uniqBy([...currentlyExecuting, ...data], 'Key');
  }, [currentlyExecuting, queueItemsQuery.data]);

  return list.length > 0
    ? list.map(item => <QueueItem item={item} key={item.Key} />)
    : <div className="flex grow items-center justify-center pb-14 font-semibold">Queue is empty!</div>;
};

const QueueProcessor = () => {
  const hasFetched = useSelector(state => state.mainpage.fetched.queueStatus);
  const layoutEditMode = useSelector(state => state.mainpage.layoutEditMode);

  return (
    <ShokoPanel
      title={<Title />}
      options={<Options />}
      isFetching={!hasFetched}
      editMode={layoutEditMode}
    >
      <QueueItems />
    </ShokoPanel>
  );
};

export default QueueProcessor;
