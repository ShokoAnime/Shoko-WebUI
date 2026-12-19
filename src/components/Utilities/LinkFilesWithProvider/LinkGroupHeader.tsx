type Props = {
  title: string;
  year?: string;
  count: number;
};

const LinkGroupHeader = ({ count, title, year }: Props) => (
  <div className="flex gap-x-2 border-b border-panel-border bg-panel-table-header p-2 text-sm font-semibold">
    <span className="truncate">{title}</span>
    {year && <span className="opacity-65">{year}</span>}
    <span className="whitespace-nowrap opacity-65">{`· ${count} ${count === 1 ? 'file' : 'files'}`}</span>
  </div>
);

export default LinkGroupHeader;
