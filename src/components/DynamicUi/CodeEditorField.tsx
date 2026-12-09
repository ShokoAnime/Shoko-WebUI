import { Suspense, lazy } from 'react';
import { mdiLoading } from '@mdi/js';
import { Icon } from '@mdi/react';

import ElementFrame from '@/components/DynamicUi/ElementFrame';

import type { UiElementOfKindType } from '@/core/types/api/configuration';

const CodeEditor = lazy(() => import('@/components/Dynamic/CodeEditor'));

type Props = {
  disabled: boolean;
  element: UiElementOfKindType<'code-editor'>;
  onChange: (value: unknown) => void;
  path: string;
  value: unknown;
};

const CodeEditorField = ({ disabled, element, onChange, path, value }: Props) => (
  <ElementFrame element={element} path={path}>
    {/* The editor fills its parent's height, so it collapses without a set one. */}
    <div className="h-96">
      <Suspense
        fallback={
          <div className="flex h-full items-center justify-center">
            <Icon path={mdiLoading} spin size={3} />
          </div>
        }
      >
        <CodeEditor
          autoFormatOnLoad={element.AutoFormatOnLoad}
          language={element.Language === 'plain-text' ? 'plaintext' : element.Language}
          onChange={onChange}
          readOnly={disabled}
          value={typeof value === 'string' ? value : ''}
        />
      </Suspense>
    </div>
  </ElementFrame>
);

export default CodeEditorField;
