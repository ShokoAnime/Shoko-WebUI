import ActionButton from '@/components/DynamicUi/container/ActionButton';
import ContainerMember from '@/components/DynamicUi/container/ContainerMember';
import FloatingSection from '@/components/DynamicUi/container/FloatingSection';

import type { UiSectionContainerElementType, UiStructureEntryType } from '@/core/types/api/configuration';

export type ContainerScopeProps = {
  container: UiSectionContainerElementType;
  disabled: boolean;
  draft: Record<string, unknown>;
  path: string;
  setMember: (key: string, value: unknown) => void;
};

type Props = ContainerScopeProps & {
  structure: UiStructureEntryType[];
  skipMember?: string | null;
};

const ContainerStructure = ({ skipMember = null, structure, ...scope }: Props) => {
  const { container, disabled, draft, path, setMember } = scope;

  return (
    <div className="flex flex-col gap-y-4">
      {structure.map((entry) => {
        if (entry.Kind === 'floating-section') {
          const section = container.FloatingSections[entry.Name];
          if (!section) return null;
          return <FloatingSection key={`section:${entry.Name}`} section={section} {...scope} />;
        }

        if (entry.Kind === 'action') {
          const action = container.Actions[entry.Name];
          if (!action) return null;
          return (
            <div key={`action:${entry.Name}`} className="flex">
              <ActionButton action={action} disabled={disabled} path={path} scope={draft} />
            </div>
          );
        }

        const element = entry.Kind === 'item' && entry.Name !== skipMember ? container.Items[entry.Name] : undefined;
        if (!element) return null;

        return (
          <ContainerMember
            key={`item:${entry.Name}`}
            disabled={disabled}
            draft={draft}
            element={element}
            name={entry.Name}
            path={path}
            setMember={setMember}
          />
        );
      })}
    </div>
  );
};

export default ContainerStructure;
