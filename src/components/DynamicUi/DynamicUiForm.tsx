import { useState } from 'react';
import { mdiLoading } from '@mdi/js';
import { Icon } from '@mdi/react';
import { isEqual } from 'lodash';

import DynamicElement from '@/components/DynamicUi/DynamicElement';
import { DynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import FormErrors from '@/components/DynamicUi/FormErrors';
import useFormInteractions from '@/components/DynamicUi/useFormInteractions';
import Checkbox from '@/components/Input/Checkbox';
import { useConfigurationUiDefinitionQuery } from '@/core/react-query/configuration/queries';
import { getFormLevelErrors, hasAdvancedElement } from '@/core/utilities/dynamicForm';

type Props = {
  configurationId: string;
  /** The errors by member path: the ones from a save, and the ones live edits and actions file. */
  errors: Record<string, string[]>;
  onChange: (value: Record<string, unknown>) => void;
  onErrorsChange: (errors: Record<string, string[]>) => void;
  value: Record<string, unknown>;
  hideHeader?: boolean;
  /** What is saved, so that "disable if no changes" actions know whether anything changed. */
  savedValue?: Record<string, unknown>;
};

const DynamicUiForm = ({
  configurationId,
  errors,
  hideHeader = false,
  onChange,
  onErrorsChange,
  savedValue,
  value,
}: Props) => {
  const definitionQuery = useConfigurationUiDefinitionQuery(configurationId);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const { onAction, onReact, pendingAction } = useFormInteractions({
    configurationId,
    errors,
    onChange,
    onErrorsChange,
    value,
  });

  if (definitionQuery.isPending) {
    return (
      <div className="flex grow items-center justify-center py-16 text-panel-text-primary">
        <Icon path={mdiLoading} spin size={5} />
      </div>
    );
  }

  if (definitionQuery.isError) {
    return (
      <div className="flex grow items-center justify-center py-16 text-panel-text-important">
        <span>Failed to load the configuration form.</span>
      </div>
    );
  }

  const { Definitions: definitions, Root: root } = definitionQuery.data;

  return (
    <DynamicUiContext
      value={{
        configurationId,
        definitions,
        errors,
        isModified: savedValue === undefined || !isEqual(savedValue, value),
        onAction,
        onReact,
        pendingAction,
        showAdvanced,
      }}
    >
      <div className="flex flex-col gap-y-6">
        <FormErrors errors={getFormLevelErrors(errors, root, definitions)} />
        {hasAdvancedElement(definitionQuery.data) && (
          <Checkbox
            id={`dynamic-ui-${configurationId}-advanced`}
            isChecked={showAdvanced}
            label="Show advanced settings"
            onChange={event => setShowAdvanced(event.target.checked)}
            justify
          />
        )}
        <DynamicElement
          element={root}
          hideHeader={hideHeader}
          onChange={next => onChange(next as Record<string, unknown>)}
          path=""
          scope={value}
          value={value}
        />
      </div>
    </DynamicUiContext>
  );
};

export default DynamicUiForm;
