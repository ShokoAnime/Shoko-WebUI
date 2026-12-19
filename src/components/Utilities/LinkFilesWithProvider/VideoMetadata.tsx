import { formatFolderPath } from '@/components/Utilities/constants';
import MetadataField from '@/components/Utilities/LinkFilesWithProvider/MetadataField';
import { extractFileNameFromPath } from '@/core/util';
import { formatReleaseSource } from '@/core/utilities/releaseInfoHelpers';
import useManagedFolderName from '@/hooks/useManagedFolderName';

import type { ManualLinkType } from '@/core/types/utilities/link-files-with-providers';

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
        <MetadataField className="font-semibold" type="group" label="Group" value={link.release.Group} />
        <MetadataField label="Version" value={link.release.Version} />
        <MetadataField type="flag" label="Chaptered" value={link.release.IsChaptered} />
        <MetadataField type="flag" label="Creditless" value={link.release.IsCreditless} />
        <MetadataField type="flag" label="Censored" value={link.release.IsCensored} />
        <MetadataField type="flag" label="Corrupted" value={link.release.IsCorrupted} />
        <MetadataField type="flag" label="Deprecated" value={link.release.IsDeprecated} />
        <MetadataField label="Source" value={formatReleaseSource(link.release.Source)} />
        <MetadataField label="Released on" value={link.release.Released} />
        <MetadataField label="Comment" value={link.release.Comment ?? '-'} />
      </div>
    </div>
  );
};

export default VideoMetadata;
