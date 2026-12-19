import type { ReleaseGroupType } from '@/core/types/api/file';

type Field =
  | { type: 'flag', value?: boolean | null }
  | { type: 'group', value?: ReleaseGroupType }
  | { type?: 'text', value?: number | string };

type Props = Field & { className?: string, label: string };

const formatValue = (field: Field) => {
  switch (field.type) {
    case 'flag':
      if (field.value == null) return 'N/A';
      return field.value ? 'Yes' : 'No';
    case 'group':
      return field.value ? `${field.value.Name} (${field.value.Source})` : 'Unknown';
    default:
      return field.value;
  }
};

// The value has its own element, as a page translator breaks React's updates of bare text
const MetadataField = ({ className, label, ...field }: Props) => (
  <div className={className}>
    {label}:&nbsp;
    <span>{formatValue(field)}</span>
  </div>
);

export default MetadataField;
