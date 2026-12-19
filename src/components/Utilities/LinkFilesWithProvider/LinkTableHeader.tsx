import cx from 'classnames';

import linkTableColumns, { wideScreenOnly } from './linkTableColumns';

import type { WebUISettingsType } from '@/core/types/api/settings';

const LinkTableHeader = ({ order }: { order: WebUISettingsType['linkWithProviders']['order'] }) => (
  <div className={cx('bg-panel-table-header py-2 text-sm font-semibold', linkTableColumns[order])}>
    <span />
    <span>Filename</span>
    <span>Group</span>
    {order === 'filename' && <span>Series</span>}
    {order === 'filename' && <span>Year</span>}
    <span>Episode</span>
    <span>Ver</span>
    <span>Source</span>
    <span className={wideScreenOnly}>Provider</span>
    <span className={wideScreenOnly}>Chapt.</span>
    <span className={wideScreenOnly}>C-less</span>
    <span>Released</span>
    <span>Cens.</span>
    <span>Comment</span>
  </div>
);

export default LinkTableHeader;
