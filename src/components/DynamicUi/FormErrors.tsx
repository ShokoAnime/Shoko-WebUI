type Props = {
  errors: Record<string, string[]>;
};

const FormErrors = ({ errors }: Props) => {
  const entries = Object.entries(errors);
  if (entries.length === 0) return null;

  return (
    <div className="flex flex-col gap-y-1 rounded-lg border border-panel-text-danger p-4 text-sm text-panel-text-danger">
      {entries.flatMap(([path, messages]) =>
        messages.map(message => <span key={`${path}|${message}`}>{path === '' ? message : `${path}: ${message}`}</span>)
      )}
    </div>
  );
};

export default FormErrors;
