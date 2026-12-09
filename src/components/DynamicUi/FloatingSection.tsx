import ActionBar from '@/components/DynamicUi/ActionBar';
import ContainerStructure from '@/components/DynamicUi/ContainerStructure';
import SectionHeader from '@/components/DynamicUi/SectionHeader';

import type { ContainerScopeProps } from '@/components/DynamicUi/ContainerStructure';
import type { UiFloatingSectionType } from '@/core/types/api/configuration';

type Props = ContainerScopeProps & {
  section: UiFloatingSectionType;
  hideTitle?: boolean;
};

const FloatingSection = ({ hideTitle = false, section, ...scope }: Props) => (
  <div className="flex flex-col gap-y-4">
    {!hideTitle && <SectionHeader description={section.Description} isSub title={section.Title} />}
    <ActionBar names={section.StartActions} {...scope} />
    <ContainerStructure structure={section.Structure} {...scope} />
    <ActionBar names={section.EndActions} {...scope} />
  </div>
);

export default FloatingSection;
