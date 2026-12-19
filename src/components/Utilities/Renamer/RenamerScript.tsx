import { Suspense, lazy } from 'react';
import { mdiLoading } from '@mdi/js';
import { Icon } from '@mdi/react';
import { findKey } from 'lodash';

import { useUiDefinitionQuery } from '@/core/react-query/configuration/queries';

import type { Updater } from 'use-immer';

const CodeEditor = lazy(
  () => import('@/components/Input/CodeEditor'),
);

type Props = {
  newConfig: Record<string, unknown>;
  setNewConfig: Updater<Record<string, unknown>>;
  configurationId: string;
};

const RenamerScript = ({ configurationId, newConfig, setNewConfig }: Props) => {
  const definitionQuery = useUiDefinitionQuery({ id: configurationId, kind: 'configuration' });

  if (definitionQuery.isPending) {
    return (
      <div className="flex grow items-center justify-center text-panel-text-primary">
        <Icon path={mdiLoading} spin size={3} />
      </div>
    );
  }

  if (!definitionQuery.data) {
    return (
      <div className="flex grow items-center justify-center text-panel-text-important">
        Failed to load the renamer settings.
      </div>
    );
  }

  const { Root: root } = definitionQuery.data;
  const members = root.Kind === 'section-container' ? root.Items : {};
  const propertyName = findKey(members, member => member.Kind === 'code-editor');
  const script = propertyName ? members[propertyName] : undefined;

  const updateScript = (value?: string) => {
    setNewConfig((draftState) => {
      if (!propertyName) return;
      draftState[propertyName] = value ?? '';
    });
  };

  if (!propertyName) {
    return (
      <div className="flex size-full grow flex-col items-center justify-center gap-y-2 text-center">
        This renamer does not have any script to edit!
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="flex grow items-center justify-center text-panel-text-primary">
          <Icon path={mdiLoading} spin size={3} />
        </div>
      }
    >
      <CodeEditor
        language={script?.Kind === 'code-editor' && script.Language !== 'plain-text' ? script.Language : 'plaintext'}
        value={newConfig[propertyName] as string}
        onChange={updateScript}
      />
    </Suspense>
  );
};

export default RenamerScript;
