import type { ReactNode } from 'react';
import cx from 'classnames';

import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import ElementDescription from '@/components/DynamicUi/field/ElementDescription';
import FieldErrors from '@/components/DynamicUi/field/FieldErrors';
import FieldLabel from '@/components/DynamicUi/field/FieldLabel';

import type { UiBaseElementType } from '@/core/types/api/configuration';

type Props = {
  children: ReactNode;
  element: UiBaseElementType;
  path: string;
  htmlFor?: string;
  /** The control draws its own label. */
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
      {element.Description && <ElementDescription>{element.Description}</ElementDescription>}
    </div>
  );
};

export default ElementFrame;
