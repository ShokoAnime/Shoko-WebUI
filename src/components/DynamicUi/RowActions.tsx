import { mdiChevronDown, mdiChevronUp, mdiTrashCanOutline } from '@mdi/js';

import IconButton from '@/components/Input/IconButton';

type Props = {
  disabled: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  onMoveDown?: () => void;
  onMoveUp?: () => void;
  onRemove?: () => void;
};

const RowActions = ({ disabled, isFirst = false, isLast = false, onMoveDown, onMoveUp, onRemove }: Props) => (
  <div className="flex shrink-0 gap-x-1">
    {onMoveUp && (
      <IconButton
        buttonSize="small"
        buttonType="secondary"
        disabled={disabled || isFirst}
        icon={mdiChevronUp}
        onClick={onMoveUp}
        tooltip="Move up"
      />
    )}
    {onMoveDown && (
      <IconButton
        buttonSize="small"
        buttonType="secondary"
        disabled={disabled || isLast}
        icon={mdiChevronDown}
        onClick={onMoveDown}
        tooltip="Move down"
      />
    )}
    {onRemove && (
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
