import DeleteActionsTab, { type DeleteActionItem } from '@/components/Collection/DeleteActionsTab';
import { useDeleteGroupMutation } from '@/core/react-query/group/mutations';
import toast from '@/core/toast';
import useNavigateVoid from '@/hooks/useNavigateVoid';

type Props = {
  groupId: number;
  onClose?: () => void;
  onNestedModalChange?: (open: boolean) => void;
};

const GroupDeleteActionsTab = ({ groupId, onClose, onNestedModalChange }: Props) => {
  const navigate = useNavigateVoid();
  const { isPending: deletePending, mutate: deleteGroup, mutateAsync: deleteGroupAsync } = useDeleteGroupMutation();

  const handleResult = (count: number, successMessage: string) => {
    if (count === 0) {
      toast.info('No series found in this group.');
      return;
    }
    toast.success(successMessage);
    onClose?.();
    navigate('/webui/collection');
  };

  const actions: DeleteActionItem[] = [
    {
      name: 'Delete Group - Keep Files',
      description:
        'Deletes every series in the group from Shoko but does not delete the files. Cached AniDB data is preserved.',
      onClick: () =>
        deleteGroup({ groupId, deleteFiles: false }, {
          onSuccess: count => handleResult(count, 'Group deleted!'),
        }),
    },
    {
      name: 'Delete Group - Remove Files',
      description: 'Deletes every series in the group from Shoko along with the files.',
      onClick: () =>
        deleteGroup({ groupId, deleteFiles: true }, {
          onSuccess: count => handleResult(count, 'Group and files deleted!'),
        }),
    },
    {
      name: 'Delete Group - All Group Data and Files',
      description:
        'Removes ALL DATA AND FILES relating to every series in the group. Use with caution, as you may get temp banned from AniDB if it\'s abused.',
      confirmTitle: 'Confirm delete ALL GROUP DATA AND FILES',
      confirmMessage: 'Are you sure you want to delete ALL GROUP DATA AND FILES?',
      onClick: async () => {
        await deleteGroupAsync({ groupId, deleteFiles: true, completelyRemove: true })
          .then(count => handleResult(count, 'Group deleted completely!'))
          .catch(() => toast.error('Group could not be deleted.'));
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

export default GroupDeleteActionsTab;
