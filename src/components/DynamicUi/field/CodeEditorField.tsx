import { Suspense, lazy } from 'react';
import type { ReactNode } from 'react';
import { mdiLoading } from '@mdi/js';
import { Icon } from '@mdi/react';
import cx from 'classnames';

import ElementFrame from '@/components/DynamicUi/field/ElementFrame';

import type { UiElementOfKindType } from '@/core/types/api/configuration';

// The editor fills its parent's height, so it collapses without a set one.
const CodeEditorFrame = ({ children, disabled }: { children: ReactNode, disabled: boolean }) => (
  <div className={cx('h-96', disabled && 'opacity-65')}>{children}</div>
);

const CodeEditor = lazy(() => import('@/components/Input/CodeEditor'));

type Props = {
  disabled: boolean;
  element: UiElementOfKindType<'code-editor'>;
  onChange: (value: unknown) => void;
  path: string;
  value: unknown;
};

const CodeEditorField = ({ disabled, element, onChange, path, value }: Props) => (
  <ElementFrame element={element} path={path}>
    <CodeEditorFrame disabled={disabled}>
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
    </CodeEditorFrame>
  </ElementFrame>
);

export default CodeEditorField;
