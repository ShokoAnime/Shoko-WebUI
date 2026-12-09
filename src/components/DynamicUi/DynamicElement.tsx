import DynamicContainer from '@/components/DynamicUi/container/DynamicContainer';
import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import CodeEditorField from '@/components/DynamicUi/field/CodeEditorField';
import EnumField from '@/components/DynamicUi/field/EnumField';
import ScalarField from '@/components/DynamicUi/field/ScalarField';
import SelectField from '@/components/DynamicUi/field/SelectField';
import TextAreaField from '@/components/DynamicUi/field/TextAreaField';
import ListField from '@/components/DynamicUi/list/ListField';
import RecordField from '@/components/DynamicUi/record/RecordField';
import UnsupportedElement from '@/components/DynamicUi/UnsupportedElement';
import {
  isElementDisabled,
  isElementShown,
  resolveReference,
  resolveVisibilityState,
} from '@/core/utilities/dynamicForm';

import type { UiElementType, UiReactiveEventType } from '@/core/types/api/configuration';

type Props = {
  element: UiElementType;
  onChange: (value: unknown) => void;
  path: string;
  /** The draft object the element sits in, which its conditions read. */
  scope: unknown;
  value: unknown;
  disabled?: boolean;
  hideHeader?: boolean;
};

type RenderProps = Omit<Props, 'disabled'> & { disabled: boolean };

const renderElement = ({ disabled, element, hideHeader, onChange, path, scope, value }: RenderProps) => {
  switch (element.Kind) {
    case 'boolean':
    case 'float':
    case 'integer':
    case 'password':
    case 'string':
      return <ScalarField disabled={disabled} element={element} onChange={onChange} path={path} value={value} />;
    case 'code-editor':
      return <CodeEditorField disabled={disabled} element={element} onChange={onChange} path={path} value={value} />;
    case 'enum':
      return <EnumField disabled={disabled} element={element} onChange={onChange} path={path} value={value} />;
    case 'text-area':
      return <TextAreaField disabled={disabled} element={element} onChange={onChange} path={path} value={value} />;
    case 'list':
      return (
        <ListField disabled={disabled} element={element} onChange={onChange} path={path} scope={scope} value={value} />
      );
    case 'record':
      return (
        <RecordField
          disabled={disabled}
          element={element}
          onChange={onChange}
          path={path}
          scope={scope}
          value={value}
        />
      );
    case 'select':
      return <SelectField disabled={disabled} element={element} onChange={onChange} path={path} value={value} />;
    case 'section-container':
      return (
        <DynamicContainer
          disabled={disabled}
          element={element}
          hideHeader={hideHeader}
          onChange={onChange}
          path={path}
          value={value}
        />
      );
    case 'unknown':
      return (
        <UnsupportedElement
          label={element.Label}
          reason={`Unknown type${element.SchemaType ? `: ${element.SchemaType}` : ''}`}
        />
      );
    default:
      return <UnsupportedElement label={element.Label} reason={`Unsupported element type: ${element.Kind}`} />;
  }
};

const DynamicElement = ({ disabled = false, element, hideHeader, onChange, path, scope, value }: Props) => {
  const { definitions, hideCodeEditors, hideReadOnly, onReact, showAdvanced } = useDynamicUiContext();

  const resolved = resolveReference(element, definitions);
  if (!resolved) {
    return <UnsupportedElement label={element.Label} reason="This element points at a definition that is missing." />;
  }

  const { Visibility: visibility } = resolved;
  if (!isElementShown(visibility, scope, showAdvanced)) return null;

  const isReadOnly = resolveVisibilityState(visibility, scope) === 'read-only';
  if ((hideReadOnly && isReadOnly) || (hideCodeEditors && resolved.Kind === 'code-editor')) return null;
  const isLocked = resolved.EnvironmentVariable !== null && !resolved.EnvironmentVariable.AllowOverride;
  const isDisabled = disabled || isReadOnly || isLocked || isElementDisabled(visibility, scope);

  const listensTo = (event: UiReactiveEventType) =>
    resolved.ReactsToLiveEdit.includes('all') || resolved.ReactsToLiveEdit.includes(event);
  const handleChange = (next: unknown) => {
    onChange(next);
    if (listensTo('edited')) onReact(path, 'edited');
    if (resolved.Kind === 'boolean' && listensTo('clicked')) onReact(path, 'clicked');
  };

  const rendered = renderElement({
    disabled: isDisabled,
    element: resolved,
    hideHeader,
    onChange: handleChange,
    path,
    scope,
    value,
  });
  if (!listensTo('focused') && !listensTo('unfocused')) return rendered;

  return (
    <div
      onBlur={() => listensTo('unfocused') && onReact(path, 'unfocused')}
      onFocus={() => listensTo('focused') && onReact(path, 'focused')}
    >
      {rendered}
    </div>
  );
};

export default DynamicElement;
