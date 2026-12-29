import { useState } from 'react';

import Action from '@/components/Collection/Series/EditSeriesTabs/Action';
import ConfirmationPromptModal from '@/components/Dialogs/ConfirmationPromptModal';

export type DeleteActionItem = {
  confirmMessage?: string;
  confirmTitle?: string;
  description: string;
  name: string;
  onClick: () => void | Promise<void>;
};

type Props = {
  actions: DeleteActionItem[];
  isPending?: boolean;
  onNestedModalChange?: (open: boolean) => void;
};

const DeleteActionsTab = ({ actions, isPending = false, onNestedModalChange }: Props) => {
  const [confirmAction, setConfirmAction] = useState<DeleteActionItem | null>(null);

  const openConfirmModal = (action: DeleteActionItem) => {
    onNestedModalChange?.(true);
    setConfirmAction(action);
  };

  const closeConfirmModal = () => {
    onNestedModalChange?.(false);
    setConfirmAction(null);
  };

  const handleConfirm = async () => {
    if (!confirmAction || isPending) return;
    await confirmAction.onClick();
  };

  return (
    <div className="flex grow flex-col gap-y-4 overflow-y-auto">
      {actions.map(action => (
        <Action
          key={action.name}
          name={action.name}
          description={action.description}
          onClick={() => {
            if (isPending) return;
            if (action.confirmTitle) {
              openConfirmModal(action);
              return;
            }
            Promise.resolve(action.onClick()).catch(console.error);
          }}
        />
      ))}
      <ConfirmationPromptModal
        show={confirmAction !== null}
        title={confirmAction?.confirmTitle ?? ''}
        onConfirm={handleConfirm}
        onClose={closeConfirmModal}
        confirmText="Delete"
        confirmButtonType="danger"
      >
        {confirmAction?.confirmMessage}
      </ConfirmationPromptModal>
    </div>
  );
};

export default DeleteActionsTab;
