import FileActionsTab from '@/components/Collection/FileActionsTab';
import {
  useRehashGroupFilesMutation,
  useRelocateGroupFilesMutation,
  useRescanGroupFilesMutation,
} from '@/core/react-query/group/mutations';

type Props = {
  groupId: number;
};

const GroupFileActionsTab = ({ groupId }: Props) => {
  const { mutate: rescanGroupFiles } = useRescanGroupFilesMutation(groupId);
  const { mutate: rehashGroupFiles } = useRehashGroupFilesMutation(groupId);
  const { mutate: relocateGroupFiles } = useRelocateGroupFilesMutation(groupId);

  return (
    <FileActionsTab
      entityLabel="group"
      onRehash={rehashGroupFiles}
      onRelocate={relocateGroupFiles}
      onRescan={rescanGroupFiles}
    />
  );
};

export default GroupFileActionsTab;
