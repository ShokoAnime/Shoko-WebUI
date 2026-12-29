import DeleteActionsTab, { type DeleteActionItem } from '@/components/Collection/DeleteActionsTab';
import { useDeleteSeriesMutation } from '@/core/react-query/series/mutations';
import toast from '@/core/toast';
import useNavigateVoid from '@/hooks/useNavigateVoid';

type Props = {
  onNestedModalChange?: (open: boolean) => void;
  seriesId: number;
};

const SeriesDeleteActionsTab = ({ onNestedModalChange, seriesId }: Props) => {
  const navigate = useNavigateVoid();
  const { isPending: deletePending, mutate: deleteSeries, mutateAsync: deleteSeriesAsync } = useDeleteSeriesMutation();

  const navigateToCollection = () => navigate('/webui/collection');

  const actions: DeleteActionItem[] = [
    {
      name: 'Delete Series - Keep Files',
      description: 'Deletes the series from Shoko but does not delete the files. Cached AniDB data is preserved.',
      onClick: () =>
        deleteSeries({ seriesId, deleteFiles: false }, {
          onSuccess: () => {
            toast.success('Series deleted!');
            navigateToCollection();
          },
        }),
    },
    {
      name: 'Delete Series - Remove Files',
      description: 'Deletes the series from Shoko along with the files.',
      onClick: () =>
        deleteSeries({ seriesId, deleteFiles: true }, {
          onSuccess: () => {
            toast.success('Series and files deleted!');
            navigateToCollection();
          },
        }),
    },
    {
      name: 'Delete Series - All Series Data and Files',
      description:
        'Removes ALL DATA AND FILES relating to the series. Use with caution, as you may get temp banned from AniDB if it\'s abused.',
      confirmTitle: 'Confirm delete ALL SERIES DATA AND FILES',
      confirmMessage: 'Are you sure you want to delete ALL SERIES DATA AND FILES?',
      onClick: async () => {
        await deleteSeriesAsync({ seriesId, deleteFiles: true, completelyRemove: true })
          .then(() => {
            toast.success('Series deleted completely!');
            navigateToCollection();
          })
          .catch(() => toast.error('Series could not be deleted.'));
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

export default SeriesDeleteActionsTab;
