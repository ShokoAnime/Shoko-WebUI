import { createContext, use } from 'react';

import type { UiElementType } from '@/core/types/api/configuration';

type DynamicUiContextType = {
  configurationId: string;
  definitions: Record<string, UiElementType>;
  showAdvanced: boolean;
};

export const DynamicUiContext = createContext<DynamicUiContextType>({
  configurationId: '',
  definitions: {},
  showAdvanced: false,
});

export const useDynamicUiContext = () => use(DynamicUiContext);
