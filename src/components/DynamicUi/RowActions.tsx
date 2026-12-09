import { mdiChevronDown, mdiChevronUp, mdiTrashCanOutline } from '@mdi/js';

import IconButton from '@/components/Input/IconButton';

type Props = {
  canRemove: boolean;
  count: number;
  disabled: boolean;
  index: number;
  onMove: (offset: number) => void;
  onRemove: () => void;
  sortable: boolean;
};

const RowActions = ({ canRemove, count, disabled, index, onMove, onRemove, sortable }: Props) => (
  <div className="flex shrink-0 gap-x-1">
    {sortable && (
      <>
        <IconButton
          buttonSize="small"
          buttonType="secondary"
          disabled={disabled || index === 0}
          icon={mdiChevronUp}
          onClick={() => onMove(-1)}
          tooltip="Move up"
        />
        <IconButton
          buttonSize="small"
          buttonType="secondary"
          disabled={disabled || index === count - 1}
          icon={mdiChevronDown}
          onClick={() => onMove(1)}
          tooltip="Move down"
        />
      </>
    )}
    {canRemove && (
      <IconButton
        buttonSize="small"
        buttonType="danger"
        disabled={disabled}
        icon={mdiTrashCanOutline}
        onClick={onRemove}
        tooltip="Remove"
      />
    )}
  </div>
);

export default RowActions;
