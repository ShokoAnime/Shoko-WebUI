import ActionButton from '@/components/DynamicUi/container/ActionButton';

import type { ContainerScopeProps } from '@/components/DynamicUi/container/ContainerStructure';

type Props = Pick<ContainerScopeProps, 'container' | 'disabled' | 'draft' | 'path'> & {
  names: string[];
};

const ActionBar = ({ container, disabled, draft, names, path }: Props) => {
  const buttons = names.flatMap((name) => {
    const action = container.Actions[name];
    return action ? [<ActionButton action={action} disabled={disabled} key={name} path={path} scope={draft} />] : [];
  });
  if (buttons.length === 0) return null;

  return <div className="flex flex-wrap gap-3">{buttons}</div>;
};

export default ActionBar;
