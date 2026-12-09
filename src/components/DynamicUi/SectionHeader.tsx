import ShokoMarkdown from '@/components/ShokoMarkdown';

type Props = {
  description: string | null;
  title?: string;
};

const SectionHeader = ({ description, title }: Props) => (
  <div className="flex flex-col gap-y-1">
    {title && <div className="text-xl font-semibold">{title}</div>}
    {description && (
      <div className="text-sm opacity-65">
        <ShokoMarkdown>{description}</ShokoMarkdown>
      </div>
    )}
  </div>
);

export default SectionHeader;
