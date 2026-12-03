import { useMemo } from 'react';
import { mdiLoading } from '@mdi/js';
import { Icon } from '@mdi/react';
import { useToggle } from 'usehooks-ts';

import Button from '@/components/Input/Button';
import InsetPanel from '@/components/Panels/InsetPanel';
import RepositoryModal from '@/components/Settings/PluginManagement/Dialogs/RepositoryModal';
import RepositoryCard from '@/components/Settings/PluginManagement/RepositoryCard';
import {
  useRestoreDefaultPluginPackageRepositoriesMutation,
  useSyncAllPluginPackageRepositoriesMutation,
} from '@/core/react-query/plugin-package/mutations';
import { usePluginPackageRepositoriesQuery } from '@/core/react-query/plugin-package/queries';
import toast from '@/core/toast';

type Props = {
  query: string;
};

const RepositoriesSection = ({ query }: Props) => {
  const repositoriesQuery = usePluginPackageRepositoriesQuery();
  const { isPending: isSyncAllPending, mutate: syncAll } = useSyncAllPluginPackageRepositoriesMutation();
  const { isPending: isRestorePending, mutate: restoreDefaults } = useRestoreDefaultPluginPackageRepositoriesMutation();
  const [showRepositoryModal, toggleRepositoryModal] = useToggle(false);

  const handleRestoreDefaults = () => {
    restoreDefaults(undefined, {
      onSuccess: restored =>
        toast.success(
          restored.length > 0 ? 'Default repositories restored' : 'No default repository was missing',
          restored.map(repository => repository.Name).join(', '),
        ),
      onError: () => toast.error('Failed to restore the default repositories'),
    });
  };

  const repositories = useMemo(() => {
    if (!repositoriesQuery.data) return [];
    if (!query) return repositoriesQuery.data;

    const matchesQuery = (value: string) => value.toLowerCase().includes(query);

    return repositoriesQuery.data.filter(repository => [repository.Name, repository.Url].some(matchesQuery));
  }, [query, repositoriesQuery.data]);

  const handleSyncAll = () => {
    syncAll(undefined, {
      onSuccess: () => toast.success('Repositories synchronized'),
      onError: () => toast.error('Failed to synchronize repositories'),
    });
  };

  if (repositoriesQuery.isPending) {
    return (
      <div className="flex grow items-center justify-center text-panel-text-primary">
        <Icon path={mdiLoading} spin size={4} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-y-4">
      <div className="flex justify-end gap-x-3">
        <Button
          buttonType="secondary"
          buttonSize="normal"
          onClick={handleRestoreDefaults}
          loading={isRestorePending}
          tooltip="Add back the repositories shipped with the server that were removed"
        >
          Restore Defaults
        </Button>

        <Button
          buttonType="secondary"
          buttonSize="normal"
          onClick={toggleRepositoryModal}
        >
          Add Repository
        </Button>

        <Button
          buttonType="secondary"
          buttonSize="normal"
          onClick={handleSyncAll}
          loading={isSyncAllPending}
          disabled={repositoriesQuery.isError}
        >
          Sync All
        </Button>
      </div>

      {(repositoriesQuery.isError || repositoriesQuery.data?.length === 0) && (
        <InsetPanel className="flex flex-col gap-y-2 p-6">
          <div className="text-lg font-semibold">Repositories unavailable</div>
          <div className="opacity-65">
            {repositoriesQuery.isError ? 'Repository data could not be loaded.' : 'No repositories are configured'}
          </div>
        </InsetPanel>
      )}

      <div className="flex flex-col gap-y-3">
        {repositories.map(repository => (
          <RepositoryCard
            key={repository.ID}
            repository={repository}
          />
        ))}
      </div>

      <RepositoryModal
        show={showRepositoryModal}
        onClose={toggleRepositoryModal}
      />
    </div>
  );
};

export default RepositoriesSection;
