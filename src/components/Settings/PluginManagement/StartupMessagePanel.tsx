type Props = {
  message: string;
};

const StartupMessagePanel = ({ message }: Props) => (
  <div className="rounded-lg border border-panel-text-danger px-4 py-3 whitespace-pre-wrap">
    {message}
  </div>
);

export default StartupMessagePanel;
