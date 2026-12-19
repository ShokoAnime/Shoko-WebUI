import { createContext, use } from 'react';

import type { UiActionType, UiElementType, UiReactiveEventType, UiSourceType } from '@/core/types/api/configuration';

type DynamicUiContextType = {
  source: UiSourceType;
  definitions: Record<string, UiElementType>;
  draft: Record<string, unknown>;
  errors: Record<string, string[]>;
  hiddenMembers?: string[];
  hideCodeEditors: boolean;
  hideReadOnly: boolean;
  isModified: boolean;
  pendingAction: string | null;
  showAdvanced: boolean;
  onAction: (action: UiActionType, path: string) => void;
  onReact: (path: string, event: UiReactiveEventType) => void;
};

export const DynamicUiContext = createContext<DynamicUiContextType>({
  definitions: {},
  draft: {},
  errors: {},
  hideCodeEditors: false,
  hideReadOnly: false,
  isModified: false,
  onAction: () => undefined,
  onReact: () => undefined,
  pendingAction: null,
  showAdvanced: false,
  source: { id: '', kind: 'configuration' },
});

export const useDynamicUiContext = () => use(DynamicUiContext);
