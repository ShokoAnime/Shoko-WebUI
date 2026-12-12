import { createContext, use } from 'react';

import type { UiActionType, UiElementType, UiReactiveEventType } from '@/core/types/api/configuration';

type DynamicUiContextType = {
  configurationId: string;
  definitions: Record<string, UiElementType>;
  draft: Record<string, unknown>;
  errors: Record<string, string[]>;
  isModified: boolean;
  pendingAction: string | null;
  showAdvanced: boolean;
  onAction: (action: UiActionType, path: string) => void;
  onReact: (path: string, event: UiReactiveEventType) => void;
};

export const DynamicUiContext = createContext<DynamicUiContextType>({
  configurationId: '',
  definitions: {},
  draft: {},
  errors: {},
  isModified: false,
  onAction: () => undefined,
  onReact: () => undefined,
  pendingAction: null,
  showAdvanced: false,
});

export const useDynamicUiContext = () => use(DynamicUiContext);
