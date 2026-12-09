import { useState } from 'react';
import { isEqual } from 'lodash';

import DynamicElement from '@/components/DynamicUi/DynamicElement';
import { DynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import FormErrors from '@/components/DynamicUi/FormErrors';
import FormStatus from '@/components/DynamicUi/FormStatus';
import useFormInteractions from '@/components/DynamicUi/useFormInteractions';
import Checkbox from '@/components/Input/Checkbox';
import { useConfigurationUiDefinitionQuery } from '@/core/react-query/configuration/queries';
import { getFormLevelErrors, hasAdvancedElement } from '@/core/utilities/dynamicForm';

type Props = {
  configurationId: string;
  errors: Record<string, string[]>;
  onChange: (value: Record<string, unknown>) => void;
  onErrorsChange: (errors: Record<string, string[]>) => void;
  value: Record<string, unknown>;
  hideCodeEditors?: boolean;
  hideHeader?: boolean;
  hideReadOnly?: boolean;
  savedValue?: Record<string, unknown>;
};

const ConfigurationForm = ({
  configurationId,
  errors,
  hideCodeEditors = false,
  hideHeader = false,
  hideReadOnly = false,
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

  if (definitionQuery.isPending || definitionQuery.isError) return <FormStatus isError={definitionQuery.isError} />;

  const { Definitions: definitions, Root: root } = definitionQuery.data;

  return (
    <DynamicUiContext
      value={{
        configurationId,
        definitions,
        draft: value,
        errors,
        hideCodeEditors,
        hideReadOnly,
        isModified: savedValue === undefined || !isEqual(savedValue, value),
        onAction,
        onReact,
        pendingAction,
        showAdvanced,
      }}
    >
      <div className="flex flex-col gap-y-6">
        <FormErrors errors={getFormLevelErrors(errors, root, definitions, value, showAdvanced)} />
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

// Keyed so that nothing, such as a pending live edit, carries over from one configuration to the next.
const DynamicUiForm = ({ configurationId, ...rest }: Props) => (
  <ConfigurationForm key={configurationId} configurationId={configurationId} {...rest} />
);

export default DynamicUiForm;
