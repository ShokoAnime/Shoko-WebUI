import { mdiLoading } from '@mdi/js';
import { Icon } from '@mdi/react';

type Props = {
  isError: boolean;
  errorText?: string;
};

const FormStatus = ({ errorText = 'Failed to load the configuration form.', isError }: Props) => (
  <div className="flex grow items-center justify-center py-16 text-panel-text-primary">
    {isError
      ? <span className="text-panel-text-important">{errorText}</span>
      : <Icon path={mdiLoading} spin size={5} />}
  </div>
);

export default FormStatus;
