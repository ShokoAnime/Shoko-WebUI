import { produce } from 'immer';
import { isPlainObject } from 'lodash';

import ActionBar from '@/components/DynamicUi/container/ActionBar';
import ContainerStructure from '@/components/DynamicUi/container/ContainerStructure';
import ContainerTabs from '@/components/DynamicUi/container/ContainerTabs';
import SectionHeader from '@/components/DynamicUi/container/SectionHeader';
import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import FieldLabel from '@/components/DynamicUi/field/FieldLabel';
import Checkbox from '@/components/Input/Checkbox';

import type { ContainerScopeProps } from '@/components/DynamicUi/container/ContainerStructure';
import type { UiElementOfKindType } from '@/core/types/api/configuration';

type Props = {
  disabled: boolean;
  element: UiElementOfKindType<'section-container'>;
  onChange: (value: unknown) => void;
  path: string;
  value: unknown;
  hideHeader?: boolean;
};

const emptyDraft: Record<string, unknown> = {};

type LayoutProps = {
  scope: ContainerScopeProps;
  hideHeader: boolean;
};

const ContainerLayout = ({ hideHeader, scope }: LayoutProps) => {
  const { configurationId } = useDynamicUiContext();
  const { container: element, disabled, draft, path, setMember } = scope;

  const showHeader = !hideHeader && element.Label !== '';
  const header = showHeader && <SectionHeader description={element.Description} title={element.Label} />;

  switch (element.SectionType) {
    case 'tab':
      return (
        <div className="flex flex-col gap-y-6">
          {header}
          <ContainerTabs {...scope} />
        </div>
      );
    case 'checkbox': {
      const { ToggleMember: toggleMember } = element;
      const toggle = toggleMember ? element.Items[toggleMember] : undefined;
      const isOn = toggleMember ? draft[toggleMember] === true : true;
      return (
        <div className="flex flex-col gap-y-4">
          {toggleMember && toggle && (
            <Checkbox
              disabled={disabled}
              id={`dynamic-ui-${configurationId}-${path}-${toggleMember}`}
              isChecked={isOn}
              label={element.Label === '' ? <FieldLabel element={toggle} /> : element.Label}
              onChange={event => setMember(toggleMember, event.target.checked)}
              justify
            />
          )}
          {element.Description && <SectionHeader description={element.Description} />}
          <ContainerStructure
            structure={element.Structure}
            skipMember={toggleMember}
            {...scope}
            disabled={disabled || !isOn}
          />
        </div>
      );
    }
    case 'minimal':
      return <ContainerStructure structure={element.Structure} {...scope} />;
    default:
      return (
        <div className="flex flex-col gap-y-4">
          {header}
          <ContainerStructure structure={element.Structure} {...scope} />
        </div>
      );
  }
};

const DynamicContainer = ({ disabled, element, hideHeader = false, onChange, path, value }: Props) => {
  const draft = isPlainObject(value) ? (value as Record<string, unknown>) : emptyDraft;
  const setMember = (key: string, next: unknown) =>
    onChange(
      produce(draft, (draftNext) => {
        draftNext[key] = next;
      }),
    );
  const scope: ContainerScopeProps = { container: element, disabled, draft, path, setMember };

  return (
    <div className="flex flex-col gap-y-4">
      <ActionBar names={element.StartActions} {...scope} />
      <ContainerLayout hideHeader={hideHeader} scope={scope} />
      <ActionBar names={element.EndActions} {...scope} />
    </div>
  );
};

export default DynamicContainer;
