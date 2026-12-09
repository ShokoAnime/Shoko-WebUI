type Props = {
  messages: string[];
};

const FieldErrors = ({ messages }: Props) => (
  <div className="flex flex-col text-sm text-panel-text-danger">
    {messages.map(message => <span key={message}>{message}</span>)}
  </div>
);

export default FieldErrors;
