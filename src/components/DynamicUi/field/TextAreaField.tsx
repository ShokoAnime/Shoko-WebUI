import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import ElementFrame from '@/components/DynamicUi/field/ElementFrame';
import TextArea from '@/components/Input/TextArea';

import type { UiElementOfKindType } from '@/core/types/api/configuration';

type Props = {
  disabled: boolean;
  element: UiElementOfKindType<'text-area'>;
  onChange: (value: unknown) => void;
  path: string;
  value: unknown;
};

const TextAreaField = ({ disabled, element, onChange, path, value }: Props) => {
  const { configurationId } = useDynamicUiContext();
  const id = `dynamic-ui-${configurationId}-${path}`;

  return (
    <ElementFrame element={element} path={path} htmlFor={id}>
      <TextArea
        disabled={disabled}
        id={id}
        onChange={event => onChange(event.target.value)}
        value={typeof value === 'string' ? value : ''}
      />
    </ElementFrame>
  );
};

export default TextAreaField;
