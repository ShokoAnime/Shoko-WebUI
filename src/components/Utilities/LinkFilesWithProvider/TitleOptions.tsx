import { countBy } from 'lodash';

import type { LinkStateType, ManualLinkType } from '@/core/types/utilities/link-files-with-providers';

const TitleOptions = ({ links, selectedCount }: { links: ManualLinkType[], selectedCount: number }) => {
  const countByStatus = countBy(links, link => link.state) as Record<LinkStateType, number>;
  const submittedCount = countByStatus.submitted ?? 0;
  const pendingCount = (countByStatus.submitting ?? 0) + (countByStatus.ready ?? 0);

  // Text that comes, goes or changes gets its own element: React throws on bare text that a page translator has replaced.
  return (
    <div className="flex text-lg font-semibold">
      {(submittedCount + pendingCount) > 0 && (
        <>
          <div className="text-panel-text-important">
            {submittedCount}
          </div>
          <span>&nbsp;/&nbsp;</span>
          <div className="text-panel-text-important">
            {submittedCount + pendingCount}
          </div>
          <span>&nbsp;Submitted&nbsp;|&nbsp;</span>
        </>
      )}
      <div className="text-panel-text-important">
        {links.length}
      </div>
      <span>{links.length === 1 ? '\u00A0File' : '\u00A0Files'}</span>
      {selectedCount > 0 && (
        <>
          <span>&nbsp;|&nbsp;</span>
          <div className="text-panel-text-important">
            {selectedCount}
          </div>
          <span>&nbsp;Selected</span>
        </>
      )}
    </div>
  );
};

export default TitleOptions;
