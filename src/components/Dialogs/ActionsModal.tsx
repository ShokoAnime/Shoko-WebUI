import { useMemo, useState } from 'react';
import cx from 'classnames';
import { map } from 'lodash';

import ServerActionList from '@/components/Dialogs/ServerActionList';
import ModalPanel from '@/components/Panels/ModalPanel';
import quickActions from '@/core/quick-actions';
import { useRunActionMutation } from '@/core/react-query/action/mutations';
import { useInvalidatePlexTokenMutation } from '@/core/react-query/plex/mutations';
import toast from '@/core/toast';

const actions = {
  import: {
    title: 'Import',
    data: [
      'run-import',
      'remove-missing-files-mylist',
      'remove-missing-files',
      'import-new-files',
    ],
  },
  anidb: {
    title: 'AniDB',
    data: [
      'download-missing-anidb-data',
      'sync-votes',
      'add-all-manually-linked-files-to-mylist',
      'update-all-anidb-info',
      'update-anidb-calendar',
      'get-anidb-notifications',
      'process-moved-files',
      'sync-mylist',
    ],
  },
  tmdb: {
    title: 'TMDB',
    data: [
      'search-for-tmdb-matches',
      'update-all-tmdb-shows',
      'delete-unused-tmdb-shows',
      'update-all-tmdb-movies',
      'delete-unused-tmdb-movies',
      'download-missing-tmdb-people',
      'purge-tmdb-movie-collections',
      'purge-tmdb-show-alternate-orderings',
    ],
  },
  shoko: {
    title: 'Shoko',
    data: [
      'avdump-mismatched-files',
      'recreate-all-groups',
      'rename-all-groups',
      'update-missing-anidb-file-release-groups',
      'update-missing-anidb-file-info',
      'update-all-mediainfo',
      'update-series-stats',
    ],
  },
  images: {
    title: 'Images',
    data: [
      'update-all-images',
      'validate-all-images',
    ],
  },
  plex: {
    title: 'Plex',
    data: [
      'plex-sync-all',
      'plex-force-unlink',
    ],
  },
} as Record<string, { title: string, data: string[] }>;

const serverTab = 'server';

type Props = {
  show: boolean;
  onClose: () => void;
};

const Action = ({ actionKey, length }: { actionKey: string, length: number }) => {
  const { mutate: runAction } = useRunActionMutation();
  const { mutate: invalidatePlexToken } = useInvalidatePlexTokenMutation();

  const action = useMemo(() => quickActions[actionKey], [actionKey]);
  const { functionName, name } = action;

  const handleAction = () => {
    if (actionKey === 'plex-force-unlink') {
      invalidatePlexToken(undefined, {
        onSuccess: () => toast.success('Plex token invalidated!'),
      });
      return;
    }
    runAction(functionName, {
      onSuccess: () => toast.success(`Running action "${name}"`),
    });
  };

  return (
    <div
      className={cx(
        'flex cursor-pointer flex-row justify-between gap-y-2 transition-colors hover:text-panel-text-primary',
        length > 5 ? 'mr-4' : '',
      )}
      onClick={handleAction}
    >
      <div className="flex w-full flex-col gap-y-1">
        <div className="flex justify-between">
          <div>{name}</div>
        </div>
        <div className="text-sm text-panel-text opacity-65">{quickActions[actionKey].info}</div>
      </div>
    </div>
  );
};

const ActionsModal = ({ onClose, show }: Props) => {
  const [activeTab, setActiveTab] = useState('import');

  return (
    <ModalPanel
      show={show}
      onRequestClose={onClose}
      header="Actions"
      size="md"
      noPadding
    >
      <div className="flex h-116 gap-x-6 p-6">
        <div className="flex shrink-0 flex-col gap-y-6 font-semibold">
          <div className="flex flex-col gap-y-1">
            {map(actions, (value, key) => (
              <div
                className={cx(
                  activeTab === key
                    ? 'w-30 cursor-pointer rounded-lg bg-panel-menu-item-background p-3 text-center text-panel-menu-item-text'
                    : 'w-30 cursor-pointer rounded-lg p-3 text-center transition-colors hover:bg-panel-menu-item-background-hover',
                )}
                key={key}
                onClick={() => setActiveTab(key)}
              >
                {value.title}
              </div>
            ))}
            <div
              className={cx(
                activeTab === serverTab
                  ? 'w-30 cursor-pointer rounded-lg bg-panel-menu-item-background p-3 text-center text-panel-menu-item-text'
                  : 'w-30 cursor-pointer rounded-lg p-3 text-center transition-colors hover:bg-panel-menu-item-background-hover',
              )}
              onClick={() => setActiveTab(serverTab)}
            >
              Server
            </div>
          </div>
        </div>
        <div className="border-r border-panel-border" />
        <div className="flex grow">
          <div className="scroll-gutter flex grow flex-col gap-y-4 overflow-y-auto">
            {activeTab === serverTab
              ? <ServerActionList />
              : actions[activeTab].data.map((key: string) => (
                <Action actionKey={key} key={key} length={actions[activeTab].data.length} />
              ))}
          </div>
        </div>
      </div>
    </ModalPanel>
  );
};

export default ActionsModal;
