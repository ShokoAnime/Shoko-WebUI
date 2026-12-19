import { useState } from 'react';
import { isEqual } from 'lodash';

import DynamicElement from '@/components/DynamicUi/DynamicElement';
import { DynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import FormErrors from '@/components/DynamicUi/FormErrors';
import FormStatus from '@/components/DynamicUi/FormStatus';
import useFormInteractions from '@/components/DynamicUi/useFormInteractions';
import Checkbox from '@/components/Input/Checkbox';
import { useUiDefinitionQuery } from '@/core/react-query/configuration/queries';
import { describeValidationErrors, getFormLevelErrors, hasAdvancedElement } from '@/core/utilities/dynamicForm';

import type { UiSourceType } from '@/core/types/api/configuration';

type Props = {
  source: UiSourceType;
  errors: Record<string, string[]>;
  onChange: (value: Record<string, unknown>) => void;
  onErrorsChange: (errors: Record<string, string[]>) => void;
  value: Record<string, unknown>;
  hideCodeEditors?: boolean;
  hiddenMembers?: string[];
  hideHeader?: boolean;
  hideReadOnly?: boolean;
  savedValue?: Record<string, unknown>;
};

const ConfigurationForm = ({
  errors,
  hiddenMembers,
  hideCodeEditors = false,
  hideHeader = false,
  hideReadOnly = false,
  onChange,
  onErrorsChange,
  savedValue,
  source,
  value,
}: Props) => {
  const definitionQuery = useUiDefinitionQuery(source);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const { onAction, onReact, pendingAction } = useFormInteractions({
    configurationId: source.kind === 'configuration' ? source.id : null,
    errors,
    onChange,
    onErrorsChange,
    value,
  });

  if (definitionQuery.isPending || definitionQuery.isError) return <FormStatus isError={definitionQuery.isError} />;

  const { Definitions: definitions, Root: root } = definitionQuery.data;

  const shownErrors = describeValidationErrors(errors, root, definitions);

  return (
    <DynamicUiContext
      value={{
        definitions,
        draft: value,
        errors: shownErrors,
        hiddenMembers,
        hideCodeEditors,
        hideReadOnly,
        isModified: savedValue === undefined || !isEqual(savedValue, value),
        onAction,
        onReact,
        pendingAction,
        showAdvanced,
        source,
      }}
    >
      <div className="flex flex-col gap-y-6">
        <FormErrors
          errors={getFormLevelErrors(shownErrors, root, definitions, value, {
            hiddenMembers,
            hideCodeEditors,
            hideReadOnly,
            showAdvanced,
          })}
        />
        {hasAdvancedElement(definitionQuery.data) && (
          <Checkbox
            id={`dynamic-ui-${source.id}-advanced`}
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

// Keyed so that nothing, such as a pending live edit, carries over from one source to the next.
const DynamicUiForm = ({ source, ...rest }: Props) => (
  <ConfigurationForm key={`${source.kind}-${source.id}`} source={source} {...rest} />
);

export default DynamicUiForm;
