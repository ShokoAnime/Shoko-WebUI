import DeleteActionsTab, { type DeleteActionItem } from '@/components/Collection/DeleteActionsTab';
import { useDeleteEpisodeFilesMutation } from '@/core/react-query/episode/mutations';
import toast from '@/core/toast';

type Props = {
  episodeId: number;
  onClose?: () => void;
  onNestedModalChange?: (open: boolean) => void;
  seriesId?: number;
};

const EpisodeDeleteActionsTab = ({ episodeId, onClose, onNestedModalChange, seriesId }: Props) => {
  const {
    isPending: deletePending,
    mutate: deleteEpisodeFiles,
    mutateAsync: deleteEpisodeFilesAsync,
  } = useDeleteEpisodeFilesMutation(episodeId, seriesId);

  const handleResult = (count: number, successMessage: string) => {
    if (count === 0) {
      toast.info('No files found for this episode.');
      return;
    }
    toast.success(successMessage);
    onClose?.();
  };

  const actions: DeleteActionItem[] = [
    {
      name: 'Delete Files - Keep on Disk',
      description: 'Removes every file associated with the episode from Shoko without deleting the files from disk.',
      onClick: () =>
        deleteEpisodeFiles({ removeFiles: false }, {
          onSuccess: count => handleResult(count, 'Episode files removed from Shoko!'),
        }),
    },
    {
      name: 'Delete Files - Remove from Disk',
      description: 'Removes every file associated with the episode from Shoko and deletes them from disk.',
      confirmTitle: 'Confirm delete episode files',
      confirmMessage: 'Are you sure you want to delete every file associated with this episode from disk?',
      onClick: async () => {
        await deleteEpisodeFilesAsync({ removeFiles: true })
          .then(count => handleResult(count, 'Episode files deleted!'))
          .catch(() => toast.error('Episode files could not be deleted.'));
      },
    },
  ];

  return (
    <DeleteActionsTab
      actions={actions}
      isPending={deletePending}
      onNestedModalChange={onNestedModalChange}
    />
  );
};

export default EpisodeDeleteActionsTab;
