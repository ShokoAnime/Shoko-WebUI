import DynamicElement from '@/components/DynamicUi/DynamicElement';
import { appendMemberPath } from '@/core/utilities/dynamicForm';

import type { ContainerScopeProps } from '@/components/DynamicUi/container/ContainerStructure';
import type { UiElementType } from '@/core/types/api/configuration';

type Props = Pick<ContainerScopeProps, 'disabled' | 'draft' | 'path' | 'setMember'> & {
  element: UiElementType;
  name: string;
  hideHeader?: boolean;
};

const ContainerMember = ({ disabled, draft, element, hideHeader, name, path, setMember }: Props) => (
  <DynamicElement
    disabled={disabled}
    element={element}
    hideHeader={hideHeader}
    onChange={value => setMember(name, value)}
    path={appendMemberPath(path, name)}
    scope={draft}
    value={draft[name]}
  />
);

export default ContainerMember;
