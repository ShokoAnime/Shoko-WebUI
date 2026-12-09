import ElementDescription from '@/components/DynamicUi/field/ElementDescription';

type Props = {
  description: string | null;
  title?: string;
  isSub?: boolean;
};

const SectionHeader = ({ description, isSub = false, title }: Props) => (
  <div className="flex flex-col gap-y-1">
    {title && <div className={isSub ? 'font-semibold' : 'text-xl font-semibold'}>{title}</div>}
    {description && <ElementDescription>{description}</ElementDescription>}
  </div>
);

export default SectionHeader;
