import ShokoMarkdown from '@/components/ShokoMarkdown';

type Props = {
  children: string;
};

const ElementDescription = ({ children }: Props) => (
  <div className="text-sm opacity-65">
    <ShokoMarkdown>{children}</ShokoMarkdown>
  </div>
);

export default ElementDescription;
