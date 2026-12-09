import { mdiPlus } from '@mdi/js';
import { Icon } from '@mdi/react';

import Button from '@/components/Input/Button';

type Props = {
  disabled: boolean;
  onClick: () => void;
  label?: string;
};

const AddRowButton = ({ disabled, label = 'Add', onClick }: Props) => (
  <Button buttonSize="small" buttonType="secondary" disabled={disabled} onClick={onClick} className="self-start">
    <div className="flex items-center gap-x-2">
      <Icon path={mdiPlus} size={0.9} />
      <span>{label}</span>
    </div>
  </Button>
);

export default AddRowButton;
