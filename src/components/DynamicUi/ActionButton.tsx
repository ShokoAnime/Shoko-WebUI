import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import Button from '@/components/Input/Button';
import { isConditionMet } from '@/core/utilities/dynamicForm';

import type { ButtonType } from '@/components/Input/Button.utils';
import type { UiActionType, UiThemeType } from '@/core/types/api/configuration';

type Props = {
  action: UiActionType;
  /** Where the button sits, which is the path the server needs to run it. */
  path: string;
  /** The draft object its conditions read. */
  scope: unknown;
  disabled?: boolean;
};

const buttonTypes: Record<UiThemeType, ButtonType> = {
  danger: 'danger',
  default: 'secondary',
  important: 'primary',
  primary: 'primary',
  secondary: 'secondary',
  warning: 'secondary',
};

const ActionButton = ({ action, disabled = false, path, scope }: Props) => {
  const { isModified, onAction, pendingAction } = useDynamicUiContext();

  if (action.Toggle && !isConditionMet(action.Toggle, scope)) return null;

  const isDisabled = disabled
    || pendingAction !== null
    || (action.DisableIfNoChanges && !isModified)
    || (action.Disable !== null && isConditionMet(action.Disable, scope));

  return (
    <Button
      buttonSize={action.Size === 'small' ? 'small' : 'normal'}
      buttonType={buttonTypes[action.Theme]}
      disabled={isDisabled}
      loading={pendingAction === action.Name}
      onClick={() => onAction(action, path)}
      tooltip={action.Description ?? undefined}
    >
      {action.Title}
    </Button>
  );
};

export default ActionButton;
