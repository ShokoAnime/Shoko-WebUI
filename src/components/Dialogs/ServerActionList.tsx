import { useState } from 'react';
import { groupBy, map, sortBy } from 'lodash';

import ActionParametersModal from '@/components/Dialogs/ActionParametersModal';
import ConfirmationPromptModal from '@/components/Dialogs/ConfirmationPromptModal';
import { useInvokeActionMutation } from '@/core/react-query/action/mutations';
import { useActionsQuery } from '@/core/react-query/action/queries';
import toast from '@/core/toast';

import type { ActionInfoType } from '@/core/types/api/action';

const getInvokeUrl = (action: ActionInfoType) => `Action/${action.ID}`;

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
        invoke({ invokeUrl: getInvokeUrl(action) }).then(() => {
          toast.success(`Running action "${action.Name}"`);
        })}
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

  if (actionsQuery.isError) return <div className="text-panel-text-danger">Failed to load the actions.</div>;

  const global = sortBy(actionsQuery.data?.filter(action => action.Scope === 'Global'), 'Name');
  const groups = groupBy(global, action => action.CategoryName);

  const handleSelect = (action: ActionInfoType) => {
    if (action.HasParameters || action.RequiresConfirmation) {
      setSelected(action);
      return;
    }
    invoke({ invokeUrl: `Action/${action.ID}` }, {
      onError: () => toast.error(action.Name, 'The action could not be started.'),
      onSuccess: () => toast.success(`Running action "${action.Name}"`),
    });
  };

  return (
    <div className="flex flex-col gap-y-6">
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
