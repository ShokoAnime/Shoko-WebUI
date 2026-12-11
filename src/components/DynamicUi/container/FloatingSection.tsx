import ActionBar from '@/components/DynamicUi/container/ActionBar';
import ContainerStructure from '@/components/DynamicUi/container/ContainerStructure';
import SectionHeader from '@/components/DynamicUi/container/SectionHeader';

import type { ContainerScopeProps } from '@/components/DynamicUi/container/ContainerStructure';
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
