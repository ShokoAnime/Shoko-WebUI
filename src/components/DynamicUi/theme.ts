import type { UiThemeType } from '@/core/types/api/configuration';

export const badgeThemeClasses: Record<UiThemeType, string> = {
  danger: 'bg-panel-text-danger text-button-primary-text',
  default: 'bg-panel-input',
  important: 'bg-panel-text-important text-button-primary-text',
  primary: 'bg-panel-text-primary text-button-primary-text',
  secondary: 'bg-panel-input',
  warning: 'bg-panel-text-warning text-button-primary-text',
};
