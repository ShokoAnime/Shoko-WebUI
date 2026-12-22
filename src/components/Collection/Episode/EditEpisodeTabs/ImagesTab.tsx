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
  useSetEpisodePreferredImageMutation,
  useUnsetEpisodePreferredImageMutation,
} from '@/core/react-query/episode/mutations';
import { useEpisodeImagesQuery } from '@/core/react-query/episode/queries';
import { useDeleteImageMutation } from '@/core/react-query/image-management/mutations';

import type { ImageType } from '@/core/types/api/common';

type Props = {
  episodeId: number;
  onNestedModalChange?: (open: boolean) => void;
};

const thumbnailSize = { width: 16, height: 9 }; // rem, 16:9 ratio

const ImagesTab = ({ episodeId, onNestedModalChange }: Props) => {
  const imagesQuery = useEpisodeImagesQuery(episodeId, 'Backdrop');

  const [showUploadModal, toggleUploadModal] = useToggle(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedImage, setSelectedImage] = useState<ImageType | null>(null);

  const { mutate: setPreferred } = useSetEpisodePreferredImageMutation(episodeId, 'Backdrop');
  const { mutate: unsetPreferred } = useUnsetEpisodePreferredImageMutation(episodeId, 'Backdrop');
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

  const handleSelectionChange = (item: ImageType) => {
    setSelectedImage(prev => (prev?.UID === item.UID ? null : item));
  };

  const handleTogglePreferredImage = () => {
    if (!selectedImage) return;
    if (selectedImage.Preferred) {
      unsetPreferred(undefined, { onSuccess: () => setSelectedImage(null) });
    } else {
      setPreferred(selectedImage.UID, { onSuccess: () => setSelectedImage(null) });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedImage) return;
    await deleteImage(selectedImage.UID, {
      onSuccess: () => setSelectedImage(null),
    });
  };

  return (
    <div className="flex h-full flex-col gap-y-4">
      {imagesQuery.isError && (
        <div className="m-auto text-lg font-semibold text-panel-text-danger">
          Episode images could not be loaded!
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="text-xl font-semibold">
          Thumbnails |&nbsp;
          <span className="text-panel-text-important">{imagesQuery.data?.length ?? '-'}</span>
          &nbsp;Listed
        </div>
        <div className="flex items-center gap-x-3">
          <Button
            className="text-panel-text-primary"
            onClick={openUploadModal}
            tooltip="Upload Thumbnail"
          >
            <Icon path={mdiImagePlusOutline} size={1} />
          </Button>
          <Button
            disabled={!selectedImage}
            className={selectedImage?.Preferred ? 'text-panel-text-important' : undefined}
            onClick={handleTogglePreferredImage}
            tooltip={selectedImage?.Preferred ? 'Unset Preferred Thumbnail' : 'Set As Preferred Thumbnail'}
          >
            <Icon path={mdiStarCircleOutline} size={1} />
          </Button>
          <Button
            disabled={!selectedImage || selectedImage.Source !== 'User'}
            className="text-panel-text-danger"
            onClick={openDeleteConfirm}
            tooltip={selectedImage && selectedImage.Source !== 'User'
              ? 'Only user-uploaded images can be deleted'
              : 'Delete Thumbnail'}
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
            No thumbnails found for this episode.
          </div>
        )}

        {imagesQuery.isSuccess && (
          <div className="flex flex-wrap justify-center gap-3">
            {imagesQuery.data.map(image => (
              <div
                key={image.UID}
                onClick={() => handleSelectionChange(image)}
                className="group flex cursor-pointer items-center justify-center"
                style={{ width: `${thumbnailSize.width}rem`, height: `${thumbnailSize.height}rem` }}
              >
                <BackgroundImagePlaceholderDiv
                  image={image}
                  className={cx(
                    'size-full rounded-lg drop-shadow-md',
                    image.UID === selectedImage?.UID
                      ? 'border-4 border-panel-text-important'
                      : 'border-2 border-panel-border',
                  )}
                  linkToImage
                  zoomOnHover
                  overlayOnHover
                >
                  {image.Preferred && (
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
        id={episodeId}
        type="episode"
        imageType="Backdrops"
        label="Thumbnail"
      />

      <ConfirmationPromptModal
        show={showDeleteConfirm}
        title="Delete Thumbnail"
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
