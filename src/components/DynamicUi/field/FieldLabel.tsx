import { mdiRestart, mdiVariable } from '@mdi/js';
import { Icon } from '@mdi/react';

import { Badge } from '@/components/Badge';
import { badgeThemeClasses } from '@/components/DynamicUi/theme';

import type { UiBaseElementType } from '@/core/types/api/configuration';

type Props = {
  element: UiBaseElementType;
};

const FieldLabel = ({ element }: Props) => {
  const { Badge: badge, EnvironmentVariable: environmentVariable, Label: label, RequiresRestart: requiresRestart } =
    element;

  return (
    <span className="flex items-center gap-x-2">
      <span>{label}</span>
      {badge && <Badge className={badgeThemeClasses[badge.Theme]}>{badge.Name}</Badge>}
      {requiresRestart && (
        <span data-tooltip-id="tooltip" data-tooltip-content="Changing this requires a restart" className="flex">
          <Icon path={mdiRestart} size={0.8} className="text-panel-icon-warning" />
        </span>
      )}
      {environmentVariable && (
        <span
          data-tooltip-id="tooltip"
          data-tooltip-content={environmentVariable.AllowOverride
            ? `Can be overridden by the environment variable ${environmentVariable.Name}`
            : `Set by the environment variable ${environmentVariable.Name}`}
          className="flex"
        >
          <Icon path={mdiVariable} size={0.8} className="text-panel-icon" />
        </span>
      )}
    </span>
  );
};

export default FieldLabel;
