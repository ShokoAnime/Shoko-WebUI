import { useState } from 'react';
import { mdiLoading } from '@mdi/js';
import { Icon } from '@mdi/react';
import { isAxiosError } from 'axios';
import { groupBy, map, sortBy } from 'lodash';

import ActionParametersModal from '@/components/Dialogs/ActionParametersModal';
import ConfirmationPromptModal from '@/components/Dialogs/ConfirmationPromptModal';
import { useInvokeActionMutation } from '@/core/react-query/action/mutations';
import { useActionsQuery } from '@/core/react-query/action/queries';
import toast from '@/core/toast';
import { getRefusalMessages } from '@/core/utilities/dynamicForm';
import useToggleModalKeybinds from '@/hooks/useToggleModalKeybinds';

import type { ActionInfoType } from '@/core/types/api/action';

const getInvokeUrl = (action: ActionInfoType) => `Action/${action.ID}`;

const notifyStarted = (action: ActionInfoType) => toast.success(`Running action "${action.Name}"`);
const notifyFailed = (action: ActionInfoType, error: unknown) => {
  const [reason] = getRefusalMessages(isAxiosError(error) ? error.response?.data : undefined);
  toast.error(action.Name, reason ?? 'The action could not be started.');
};

type RunProps = {
  action: ActionInfoType;
  onClose: () => void;
};

const ConfirmAndRun = ({ action, onClose }: RunProps) => {
  const { mutateAsync: invoke } = useInvokeActionMutation();

  return (
    <ConfirmationPromptModal
      onClose={onClose}
      onConfirm={() =>
        invoke({ invokeUrl: getInvokeUrl(action) }).then(
          () => {
            notifyStarted(action);
          },
          (error: unknown) => {
            notifyFailed(action, error);
          },
        )}
      show
      title={action.Name}
    >
      {action.ConfirmationMessage ?? `Run "${action.Name}"?`}
    </ConfirmationPromptModal>
  );
};

const ServerActionList = () => {
  const actionsQuery = useActionsQuery();
  const [selected, setSelected] = useState<ActionInfoType>();
  const { mutate: invoke } = useInvokeActionMutation();

  // The action dialogs unmount on close, so they can't hand the page its hotkeys back themselves.
  useToggleModalKeybinds(!selected, 'primary');

  if (actionsQuery.isError) return <div className="text-panel-text-danger">Failed to load the actions.</div>;

  if (actionsQuery.isPending) {
    return (
      <div className="flex justify-center py-8 text-panel-text-primary">
        <Icon path={mdiLoading} spin size={3} />
      </div>
    );
  }

  const global = sortBy(actionsQuery.data?.filter(action => action.Scope === 'Global'), 'Name');
  const groups = groupBy(global, action => action.CategoryName);

  const handleSelect = (action: ActionInfoType) => {
    if (action.HasParameters || action.RequiresConfirmation) {
      setSelected(action);
      return;
    }
    invoke({ invokeUrl: getInvokeUrl(action) }, {
      onError: error => notifyFailed(action, error),
      onSuccess: () => notifyStarted(action),
    });
  };

  return (
    <div className="flex flex-col gap-y-6">
      {global.length === 0 && <div className="opacity-65">No actions available.</div>}
      {map(groups, (group, category) => (
        <div className="flex flex-col gap-y-4" key={category}>
          <div className="font-semibold text-panel-text-primary">{category}</div>
          {group.map(action => (
            <button
              type="button"
              className="flex flex-col gap-y-1 text-left transition-colors hover:text-panel-text-primary"
              key={action.ID}
              onClick={() => handleSelect(action)}
            >
              <span>{action.Name}</span>
              {action.Description && <span className="text-sm opacity-65">{action.Description}</span>}
            </button>
          ))}
        </div>
      ))}
      {selected?.HasParameters && (
        <ActionParametersModal
          action={selected}
          invokeUrl={getInvokeUrl(selected)}
          onClose={() => setSelected(undefined)}
          show
        />
      )}
      {selected && !selected.HasParameters && selected.RequiresConfirmation && (
        <ConfirmAndRun
          action={selected}
          onClose={() => setSelected(undefined)}
        />
      )}
    </div>
  );
};

export default ServerActionList;
