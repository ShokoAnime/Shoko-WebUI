import { uniq } from 'lodash';

type Props = {
  messages: string[];
};

const FieldErrors = ({ messages }: Props) => (
  <div className="flex flex-col text-sm text-panel-text-danger">
    {uniq(messages).map(message => <span key={message}>{message}</span>)}
  </div>
);

export default FieldErrors;
