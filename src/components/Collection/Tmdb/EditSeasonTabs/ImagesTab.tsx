import { useState } from 'react';
import { mdiImagePlusOutline, mdiLoading, mdiStarCircleOutline, mdiTrashCanOutline } from '@mdi/js';
import { Icon } from '@mdi/react';
import cx from 'classnames';
import { useToggle } from 'usehooks-ts';

import BackgroundImagePlaceholderDiv from '@/components/BackgroundImagePlaceholderDiv';
import ImageUploadModal from '@/components/Collection/ImageUploadModal';
import ConfirmationPromptModal from '@/components/Dialogs/ConfirmationPromptModal';
import Button from '@/components/Input/Button';
import {
  useDeleteImageMutation,
  useSetPreferredImageXrefMutation,
  useUnsetPreferredImageXrefMutation,
} from '@/core/react-query/image-management/mutations';
import { useEntityImageCrossReferencesQuery } from '@/core/react-query/image-management/queries';

import type { ImageCrossReferenceType } from '@/core/types/api/image-management';

type Props = {
  onNestedModalChange?: (open: boolean) => void;
  seasonId: string;
};

const posterSize = { width: 10, height: 15 }; // rem, 2:3 poster ratio

const ImagesTab = ({ onNestedModalChange, seasonId }: Props) => {
  const imagesQuery = useEntityImageCrossReferencesQuery({
    entitySource: 'TMDB',
    entityType: 'Season',
    entityId: seasonId,
    imageType: 'Primary',
  });

  const [showUploadModal, toggleUploadModal] = useToggle(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedXref, setSelectedXref] = useState<ImageCrossReferenceType | null>(null);

  const { mutate: setPreferred } = useSetPreferredImageXrefMutation('TMDB', 'Season', seasonId);
  const { mutate: unsetPreferred } = useUnsetPreferredImageXrefMutation('TMDB', 'Season', seasonId);
  const { mutateAsync: deleteImage } = useDeleteImageMutation();

  const openUploadModal = () => {
    onNestedModalChange?.(true);
    toggleUploadModal();
  };

  const closeUploadModal = () => {
    onNestedModalChange?.(false);
    toggleUploadModal();
  };

  const openDeleteConfirm = () => {
    onNestedModalChange?.(true);
    setShowDeleteConfirm(true);
  };

  const closeDeleteConfirm = () => {
    onNestedModalChange?.(false);
    setShowDeleteConfirm(false);
  };

  const handleSelectionChange = (item: ImageCrossReferenceType) => {
    setSelectedXref(prev => (prev?.ID === item.ID ? null : item));
  };

  const handleTogglePreferredImage = () => {
    if (!selectedXref) return;
    if (selectedXref.IsPreferred) {
      unsetPreferred(selectedXref.ID, { onSuccess: () => setSelectedXref(null) });
    } else {
      setPreferred(selectedXref.ID, { onSuccess: () => setSelectedXref(null) });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedXref) return;
    await deleteImage(selectedXref.ImageID, {
      onSuccess: () => setSelectedXref(null),
    });
  };

  return (
    <div className="flex h-full flex-col gap-y-4">
      {imagesQuery.isError && (
        <div className="m-auto text-lg font-semibold text-panel-text-danger">
          Season images could not be loaded!
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="text-xl font-semibold">
          Posters |&nbsp;
          <span className="text-panel-text-important">{imagesQuery.data?.length ?? '-'}</span>
          &nbsp;Listed
        </div>
        <div className="flex items-center gap-x-3">
          <Button
            className="text-panel-text-primary"
            onClick={openUploadModal}
            tooltip="Upload Poster"
          >
            <Icon path={mdiImagePlusOutline} size={1} />
          </Button>
          <Button
            disabled={!selectedXref}
            className={selectedXref?.IsPreferred ? 'text-panel-text-important' : undefined}
            onClick={handleTogglePreferredImage}
            tooltip={selectedXref?.IsPreferred ? 'Unset Preferred Poster' : 'Set As Preferred Poster'}
          >
            <Icon path={mdiStarCircleOutline} size={1} />
          </Button>
          <Button
            disabled={!selectedXref || selectedXref.Image?.Source !== 'User'}
            className="text-panel-text-danger"
            onClick={openDeleteConfirm}
            tooltip={selectedXref && selectedXref.Image?.Source !== 'User'
              ? 'Only user-uploaded images can be deleted'
              : 'Delete Poster'}
          >
            <Icon path={mdiTrashCanOutline} size={1} />
          </Button>
        </div>
      </div>

      <div className="grow overflow-y-auto">
        {imagesQuery.isPending && (
          <div className="flex h-full items-center justify-center py-6">
            <Icon path={mdiLoading} size={4} spin className="text-panel-text-primary" />
          </div>
        )}

        {imagesQuery.isSuccess && imagesQuery.data.length === 0 && (
          <div className="flex h-full items-center justify-center font-semibold">
            No posters found for this season.
          </div>
        )}

        {imagesQuery.isSuccess && (
          <div className="flex flex-wrap justify-center gap-3">
            {imagesQuery.data.map(xref => (
              <div
                key={xref.ID}
                onClick={() => handleSelectionChange(xref)}
                className="group flex cursor-pointer items-center justify-center"
                style={{ width: `${posterSize.width}rem`, height: `${posterSize.height}rem` }}
              >
                <BackgroundImagePlaceholderDiv
                  image={xref.Image}
                  className={cx(
                    'size-full rounded-lg drop-shadow-md',
                    xref.ID === selectedXref?.ID
                      ? 'border-4 border-panel-text-important'
                      : 'border-2 border-panel-border',
                  )}
                  linkToImage
                  zoomOnHover
                  overlayOnHover
                >
                  {xref.IsPreferred && (
                    <div
                      className="absolute top-0 right-0 z-10 rounded-bl-lg bg-panel-background-overlay p-2 text-panel-text-important"
                      data-tooltip-id="tooltip"
                      data-tooltip-content="Preferred"
                    >
                      <Icon path={mdiStarCircleOutline} size={1} />
                    </div>
                  )}
                </BackgroundImagePlaceholderDiv>
              </div>
            ))}
          </div>
        )}
      </div>

      <ImageUploadModal
        nested
        show={showUploadModal}
        onClose={closeUploadModal}
        id={seasonId}
        type="entity"
        entitySource="TMDB"
        entityType="Season"
        imageType="Posters"
      />

      <ConfirmationPromptModal
        show={showDeleteConfirm}
        title="Delete Poster"
        onConfirm={handleDeleteConfirm}
        onClose={closeDeleteConfirm}
        confirmText="Delete"
        confirmButtonType="danger"
      >
        Are you sure? This purges the image everywhere it is used.
      </ConfirmationPromptModal>
    </div>
  );
};

export default ImagesTab;
