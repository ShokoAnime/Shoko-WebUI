import { getProviderDisplayName, isUserEdited } from '@/core/utilities/releaseInfoHelpers';

import linkStateAttributes from './linkStateAttributes';

import type { ManualLinkType } from '@/core/types/utilities/link-files-with-providers';

type Props = {
  link: ManualLinkType;
};

const ProviderName = ({ link }: Props) => {
  const name = link.release.ProviderName;
  const editedByUser = isUserEdited(name);
  const providerName = link.state !== 'searching' ? getProviderDisplayName(name) : '';

  return (
    <div className="line-clamp-1">
      <span className={linkStateAttributes[link.state]?.className ?? 'text-panel-text-warning'}>
        {linkStateAttributes[link.state]?.text ?? ''}
      </span>
      {providerName && (
        <>
          &nbsp;-&nbsp;
          <span className="text-sm font-semibold">
            <span>{providerName}</span>
            {editedByUser && (
              <>
                &nbsp;
                <span className="opacity-65">(Edited by User)</span>
              </>
            )}
          </span>
        </>
      )}
    </div>
  );
};

export default ProviderName;
