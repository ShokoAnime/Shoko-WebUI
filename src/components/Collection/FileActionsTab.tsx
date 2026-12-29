import Action from '@/components/Collection/Series/EditSeriesTabs/Action';

type Props = {
  entityLabel: 'episode' | 'group' | 'series';
  onRehash: () => void;
  onRelocate: () => void;
  onRescan: () => void;
};

const FileActionsTab = ({ entityLabel, onRehash, onRelocate, onRescan }: Props) => (
  <div className="flex h-88 grow flex-col gap-y-4 overflow-y-auto">
    <Action
      name="Rescan Files"
      description={`Rescans every file associated with the ${entityLabel}.`}
      onClick={onRescan}
    />
    <Action
      name="Rehash Files"
      description={`Rehashes every file associated with the ${entityLabel}.`}
      onClick={onRehash}
    />
    <Action
      name="Relocate Files"
      description={`Rename/Move every file associated with the ${entityLabel}.`}
      onClick={onRelocate}
    />
  </div>
);

export default FileActionsTab;
