type Props = {
  label: string;
  reason: string;
};

const UnsupportedElement = ({ label, reason }: Props) => (
  <div className="flex flex-col gap-y-1 rounded-lg border border-panel-border bg-panel-background p-4">
    <span className="font-semibold text-panel-text-important">{label}</span>
    <span className="text-sm">{reason}</span>
  </div>
);

export default UnsupportedElement;
