import { formatFolderPath } from '@/components/Utilities/constants';
import { extractFileNameFromPath } from '@/core/util';
import { formatReleaseSource } from '@/core/utilities/releaseInfoHelpers';
import useManagedFolderName from '@/hooks/useManagedFolderName';

import type { ManualLinkType } from '@/core/types/utilities/link-files-with-providers';

const formatFlag = (flag?: boolean | null) => {
  if (flag == null) return 'N/A';
  return flag ? 'Yes' : 'No';
};

const VideoMetadata = ({ link }: { link: ManualLinkType }) => {
  const { file } = link;
  const path = file.Locations[0]?.RelativePath ?? '';
  const { fileName, relativePath } = extractFileNameFromPath(path);
  const folderName = useManagedFolderName(file.Locations[0]?.ManagedFolderID);

  return (
    <div className="flex flex-col gap-2 border-y border-panel-border text-sm">
      <div className="flex items-center pt-2">
        <div
          className="flex flex-col"
          data-tooltip-id="tooltip"
          data-tooltip-content={path}
          data-tooltip-delay-show={500}
        >
          <span className="line-clamp-1 text-sm font-semibold opacity-65">
            {formatFolderPath(folderName, relativePath)}
          </span>
          <span className="line-clamp-1">
            {fileName}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-y-1 overflow-auto border-t border-panel-border py-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        <div className="font-semibold">
          Group:&nbsp;
          <span>{link.release.Group ? `${link.release.Group.Name} (${link.release.Group.Source})` : 'Unknown'}</span>
        </div>

        <div>
          Version:&nbsp;
          <span>{link.release.Version}</span>
        </div>

        <div>
          Chaptered:&nbsp;
          <span>{formatFlag(link.release.IsChaptered)}</span>
        </div>

        <div>
          Creditless:&nbsp;
          <span>{formatFlag(link.release.IsCreditless)}</span>
        </div>

        <div>
          Censored:&nbsp;
          <span>{formatFlag(link.release.IsCensored)}</span>
        </div>

        <div>
          Corrupted:&nbsp;
          <span>{link.release.IsCorrupted ? 'Yes' : 'No'}</span>
        </div>

        <div>
          Deprecated:&nbsp;
          <span>{link.release.IsDeprecated ? 'Yes' : 'No'}</span>
        </div>

        <div>
          Source:&nbsp;
          <span>{formatReleaseSource(link.release.Source)}</span>
        </div>

        <div>
          Released on:&nbsp;
          <span>{link.release.Released}</span>
        </div>

        <div>
          Comment:&nbsp;
          <span>{link.release.Comment ?? '-'}</span>
        </div>
      </div>
    </div>
  );
};

export default VideoMetadata;
