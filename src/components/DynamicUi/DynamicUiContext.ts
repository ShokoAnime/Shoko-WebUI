import { createContext, use } from 'react';

import type { UiActionType, UiElementType, UiReactiveEventType } from '@/core/types/api/configuration';

type DynamicUiContextType = {
  configurationId: string;
  definitions: Record<string, UiElementType>;
  /** The errors by member path, from a save, a live edit or an action. */
  errors: Record<string, string[]>;
  /** Whether the draft differs from what is saved. */
  isModified: boolean;
  /** The action button waiting for its answer. */
  pendingAction: string | null;
  showAdvanced: boolean;
  /** Runs one of the form's action buttons; `path` is the container chain the client walked to reach it. */
  onAction: (action: UiActionType, path: string) => void;
  /** Tells the form an event happened at `path`, for the live edit to hear about if something listens. */
  onReact: (path: string, event: UiReactiveEventType) => void;
};

export const DynamicUiContext = createContext<DynamicUiContextType>({
  configurationId: '',
  definitions: {},
  errors: {},
  isModified: false,
  onAction: () => undefined,
  onReact: () => undefined,
  pendingAction: null,
  showAdvanced: false,
});

export const useDynamicUiContext = () => use(DynamicUiContext);
