import { mdiLoading } from '@mdi/js';
import { Icon } from '@mdi/react';

type Props = {
  isError: boolean;
};

const FormStatus = ({ isError }: Props) => (
  <div className="flex grow items-center justify-center py-16 text-panel-text-primary">
    {isError
      ? <span className="text-panel-text-important">Failed to load the configuration form.</span>
      : <Icon path={mdiLoading} spin size={5} />}
  </div>
);

export default FormStatus;
