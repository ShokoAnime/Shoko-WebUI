import type { ReactNode } from 'react';
import cx from 'classnames';

import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import FieldErrors from '@/components/DynamicUi/FieldErrors';
import FieldLabel from '@/components/DynamicUi/FieldLabel';
import ShokoMarkdown from '@/components/ShokoMarkdown';

import type { UiBaseElementType } from '@/core/types/api/configuration';

type Props = {
  children: ReactNode;
  element: UiBaseElementType;
  /** Where the element sits, to show the errors the server filed against it. */
  path: string;
  htmlFor?: string;
  /** The control draws its own label, so only the description is added around it. */
  inlineLabel?: boolean;
};

const ElementFrame = ({ children, element, htmlFor, inlineLabel = false, path }: Props) => {
  const { errors } = useDynamicUiContext();
  const messages = errors[path] ?? [];

  return (
    <div className={cx('flex flex-col gap-y-1', element.Size === 'full' && 'w-full')}>
      {!inlineLabel && element.Label !== '' && (
        <label htmlFor={htmlFor} className="font-semibold">
          <FieldLabel element={element} />
        </label>
      )}
      {children}
      {messages.length > 0 && <FieldErrors messages={messages} />}
      {element.Description && (
        <div className="text-sm opacity-65">
          <ShokoMarkdown>{element.Description}</ShokoMarkdown>
        </div>
      )}
    </div>
  );
};

export default ElementFrame;
