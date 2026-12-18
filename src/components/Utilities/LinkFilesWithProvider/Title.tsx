import { mdiChevronRight } from '@mdi/js';
import { Icon } from '@mdi/react';

import TextToggle from './TextToggle';

import type { WebUISettingsType } from '@/core/types/api/settings';

type View = WebUISettingsType['linkWithProviders']['view'];

const views = [{ label: 'Cards', value: 'cards' }, { label: 'Compact', value: 'compact' }] as const;

const Title = ({ onChange, view }: { view: View, onChange: (view: View) => void }) => (
  <div className="flex items-center gap-x-2 font-semibold">
    Link With Providers
    <Icon path={mdiChevronRight} size={1} />
    <TextToggle options={views} active={view} onChange={onChange} />
  </div>
);

export default Title;
