import { useState } from 'react';
import { mdiLoading } from '@mdi/js';
import { Icon } from '@mdi/react';

import DynamicElement from '@/components/DynamicUi/DynamicElement';
import { DynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import Checkbox from '@/components/Input/Checkbox';
import { useConfigurationUiDefinitionQuery } from '@/core/react-query/configuration/queries';
import { hasAdvancedElement } from '@/core/utilities/dynamicForm';

type Props = {
  configurationId: string;
  onChange: (value: Record<string, unknown>) => void;
  value: Record<string, unknown>;
  hideHeader?: boolean;
};

const DynamicUiForm = ({ configurationId, hideHeader = false, onChange, value }: Props) => {
  const definitionQuery = useConfigurationUiDefinitionQuery(configurationId);
  const [showAdvanced, setShowAdvanced] = useState(false);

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
    <DynamicUiContext value={{ configurationId, definitions, showAdvanced }}>
      <div className="flex flex-col gap-y-6">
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
