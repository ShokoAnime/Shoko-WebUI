import ActionBar from '@/components/DynamicUi/ActionBar';
import ContainerStructure from '@/components/DynamicUi/ContainerStructure';
import ShokoMarkdown from '@/components/ShokoMarkdown';

import type { ContainerScopeProps } from '@/components/DynamicUi/ContainerStructure';
import type { UiFloatingSectionType } from '@/core/types/api/configuration';

type Props = ContainerScopeProps & {
  section: UiFloatingSectionType;
  hideTitle?: boolean;
};

const FloatingSection = ({ hideTitle = false, section, ...scope }: Props) => (
  <div className="flex flex-col gap-y-4">
    {!hideTitle && (
      <div className="flex flex-col gap-y-1">
        <div className="font-semibold">{section.Title}</div>
        {section.Description && (
          <div className="text-sm opacity-65">
            <ShokoMarkdown>{section.Description}</ShokoMarkdown>
          </div>
        )}
      </div>
    )}
    <ActionBar names={section.StartActions} {...scope} />
    <ContainerStructure structure={section.Structure} {...scope} />
    <ActionBar names={section.EndActions} {...scope} />
  </div>
);

export default FloatingSection;
