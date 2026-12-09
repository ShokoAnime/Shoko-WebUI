import CodeEditorField from '@/components/DynamicUi/CodeEditorField';
import DynamicContainer from '@/components/DynamicUi/DynamicContainer';
import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import EnumField from '@/components/DynamicUi/EnumField';
import ListField from '@/components/DynamicUi/ListField';
import RecordField from '@/components/DynamicUi/RecordField';
import ScalarField from '@/components/DynamicUi/ScalarField';
import SelectField from '@/components/DynamicUi/SelectField';
import TextAreaField from '@/components/DynamicUi/TextAreaField';
import UnsupportedElement from '@/components/DynamicUi/UnsupportedElement';
import {
  isElementDisabled,
  isElementShown,
  resolveReference,
  resolveVisibilityState,
} from '@/core/utilities/dynamicForm';

import type { UiElementType } from '@/core/types/api/configuration';

type Props = {
  element: UiElementType;
  onChange: (value: unknown) => void;
  /** Where this element sits, in the server's path syntax. */
  path: string;
  /** The draft object the element sits in, which its conditions read. */
  scope: unknown;
  value: unknown;
  disabled?: boolean;
  hideHeader?: boolean;
};

const DynamicElement = ({ disabled = false, element, hideHeader, onChange, path, scope, value }: Props) => {
  const { definitions, showAdvanced } = useDynamicUiContext();

  const resolved = resolveReference(element, definitions);
  if (!resolved) {
    return <UnsupportedElement label={element.Label} reason="This element points at a definition that is missing." />;
  }

  const { Visibility: visibility } = resolved;
  if (!isElementShown(visibility, scope, showAdvanced)) return null;

  const isReadOnly = resolveVisibilityState(visibility, scope) === 'read-only';
  const isLocked = resolved.EnvironmentVariable !== null && !resolved.EnvironmentVariable.AllowOverride;
  const isDisabled = disabled || isReadOnly || isLocked || isElementDisabled(visibility, scope);

  switch (resolved.Kind) {
    case 'boolean':
    case 'float':
    case 'integer':
    case 'password':
    case 'string':
      return (
        <ScalarField
          disabled={isDisabled}
          element={resolved}
          onChange={onChange}
          path={path}
          value={value}
        />
      );
    case 'code-editor':
      return <CodeEditorField disabled={isDisabled} element={resolved} onChange={onChange} value={value} />;
    case 'enum':
      return <EnumField disabled={isDisabled} element={resolved} onChange={onChange} path={path} value={value} />;
    case 'text-area':
      return <TextAreaField disabled={isDisabled} element={resolved} onChange={onChange} path={path} value={value} />;
    case 'list':
      return (
        <ListField
          disabled={isDisabled}
          element={resolved}
          onChange={onChange}
          path={path}
          scope={scope}
          value={value}
        />
      );
    case 'record':
      return (
        <RecordField
          disabled={isDisabled}
          element={resolved}
          onChange={onChange}
          path={path}
          scope={scope}
          value={value}
        />
      );
    case 'select':
      return <SelectField disabled={isDisabled} element={resolved} onChange={onChange} path={path} value={value} />;
    case 'section-container':
      return (
        <DynamicContainer
          disabled={isDisabled}
          element={resolved}
          hideHeader={hideHeader}
          onChange={onChange}
          path={path}
          value={value}
        />
      );
    case 'unknown':
      return (
        <UnsupportedElement
          label={resolved.Label}
          reason={`Unknown type${resolved.SchemaType ? `: ${resolved.SchemaType}` : ''}`}
        />
      );
    default:
      return <UnsupportedElement label={resolved.Label} reason={`Unsupported element type: ${resolved.Kind}`} />;
  }
};

export default DynamicElement;
