import { Fragment, useState } from 'react';
import { mdiChevronRight, mdiImagePlusOutline, mdiLoading, mdiStarCircleOutline, mdiTrashCanOutline } from '@mdi/js';
import { Icon } from '@mdi/react';
import cx from 'classnames';
import { useToggle } from 'usehooks-ts';

import BackgroundImagePlaceholderDiv from '@/components/BackgroundImagePlaceholderDiv';
import ImageUploadModal from '@/components/Collection/ImageUploadModal';
import ConfirmationPromptModal from '@/components/Dialogs/ConfirmationPromptModal';
import Button from '@/components/Input/Button';
import { useDeleteImageMutation } from '@/core/react-query/image-management/mutations';

import type { DataSourceValues, ImageLinkType } from '@/core/types/api/common';
import type { ImageTabType } from '@/core/types/api/image';
import type { TextEntityTypeValues } from '@/core/types/api/text-management';

const imageTabs: ImageTabType[] = ['Posters', 'Backdrops', 'Logos'];

const imageItemSize: Record<ImageTabType, { height: number, width: number }> = {
  Posters: { width: 10, height: 15 },
  Backdrops: { width: 16, height: 9 },
  Logos: { width: 12, height: 12 },
};

export type ModalImageItem = {
  deleteId: string;
  image?: ImageLinkType;
  isPreferred: boolean;
  isUserUploaded: boolean;
  key: number | string;
};

type Props = {
  entityLabel: 'Episode' | 'Group' | 'Season';
  entitySource?: DataSourceValues;
  entityType?: TextEntityTypeValues;
  id: number | string;
  isError: boolean;
  isPending: boolean;
  isPreferring?: boolean;
  isSuccess: boolean;
  items?: ModalImageItem[];
  onNestedModalChange?: (open: boolean) => void;
  onSetPreferred: (item: ModalImageItem, onSuccess: () => void) => void;
  onTabChange: (tab: ImageTabType) => void;
  onUnsetPreferred: (item: ModalImageItem, onSuccess: () => void) => void;
  tabType: ImageTabType;
  uploadType: 'series' | 'group' | 'episode' | 'entity';
};

const ModalImagesTab = ({
  entityLabel,
  entitySource,
  entityType,
  id,
  isError,
  isPending,
  isPreferring = false,
  isSuccess,
  items,
  onNestedModalChange,
  onSetPreferred,
  onTabChange,
  onUnsetPreferred,
  tabType,
  uploadType,
}: Props) => {
  const imageLabel = tabType.slice(0, -1);
  const itemSize = imageItemSize[tabType];

  const [showUploadModal, toggleUploadModal] = useToggle(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedKey, setSelectedKey] = useState<number | string | null>(null);

  const { isPending: isDeleting, mutateAsync: deleteImage } = useDeleteImageMutation();
  const isBusy = isPreferring || isDeleting;

  const selectedItem = items?.find(item => item.key === selectedKey) ?? null;

  const handleTabChange = (newTab: ImageTabType) => {
    setSelectedKey(null);
    onTabChange(newTab);
  };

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

  const handleSelectionChange = (key: number | string) => {
    setSelectedKey(prev => (prev === key ? null : key));
  };

  const handleTogglePreferredImage = () => {
    if (!selectedItem || isBusy) return;
    if (selectedItem.isPreferred) {
      onUnsetPreferred(selectedItem, () => setSelectedKey(null));
    } else {
      onSetPreferred(selectedItem, () => setSelectedKey(null));
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedItem || isBusy) return;
    await deleteImage(selectedItem.deleteId, {
      onSuccess: () => setSelectedKey(null),
    });
  };

  return (
    <div className="flex h-full flex-col gap-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-x-2 text-xl font-semibold">
          <span>Images</span>
          <Icon path={mdiChevronRight} size={1} />
          {imageTabs.map((tab, index) => (
            <Fragment key={tab}>
              <button
                type="button"
                className={cx(
                  'cursor-pointer transition-colors hover:text-panel-text-primary',
                  tabType === tab && 'text-panel-text-primary',
                )}
                onClick={() => handleTabChange(tab)}
              >
                <span>{tab}</span>
              </button>
              {index < imageTabs.length - 1 && <div>|</div>}
            </Fragment>
          ))}
        </div>
        <div className="flex items-center gap-x-3">
          <div className="mr-2 text-base font-semibold">
            <span className="text-panel-text-important">{items?.length ?? '-'}</span>
            &nbsp;Listed
          </div>
          <Button
            className="text-panel-text-primary"
            onClick={openUploadModal}
            tooltip={`Upload ${imageLabel}`}
          >
            <Icon path={mdiImagePlusOutline} size={1} />
          </Button>
          <Button
            disabled={!selectedItem || isBusy}
            className={selectedItem?.isPreferred ? 'text-panel-text-important' : undefined}
            onClick={handleTogglePreferredImage}
            tooltip={selectedItem?.isPreferred ? `Unset Preferred ${imageLabel}` : `Set As Preferred ${imageLabel}`}
          >
            <Icon
              path={isPreferring ? mdiLoading : mdiStarCircleOutline}
              size={1}
              spin={isPreferring}
            />
          </Button>
          <Button
            disabled={!selectedItem || !selectedItem.isUserUploaded || isBusy}
            className="text-panel-text-danger"
            onClick={openDeleteConfirm}
            tooltip={selectedItem && !selectedItem.isUserUploaded
              ? 'Only user-uploaded images can be deleted'
              : `Delete ${imageLabel}`}
          >
            <Icon path={mdiTrashCanOutline} size={1} />
          </Button>
        </div>
      </div>

      <div className="grow overflow-y-auto">
        {isError && (
          <div className="flex h-full items-center justify-center text-lg font-semibold text-panel-text-danger">
            <span>{`${entityLabel} images could not be loaded!`}</span>
          </div>
        )}

        {isPending && (
          <div className="flex h-full items-center justify-center py-6">
            <Icon path={mdiLoading} size={4} spin className="text-panel-text-primary" />
          </div>
        )}

        {isSuccess && items?.length === 0 && (
          <div className="flex h-full items-center justify-center font-semibold">
            <span>{`No ${tabType.toLowerCase()} found for this ${entityLabel.toLowerCase()}.`}</span>
          </div>
        )}

        {isSuccess && items && items.length > 0 && (
          <div className="flex flex-wrap justify-center gap-3">
            {items.map(item => (
              <div
                key={item.key}
                onClick={() => handleSelectionChange(item.key)}
                className="group flex cursor-pointer items-center justify-center"
                style={{ width: `${itemSize.width}rem`, height: `${itemSize.height}rem` }}
              >
                <BackgroundImagePlaceholderDiv
                  image={item.image}
                  contain={tabType === 'Logos'}
                  className={cx(
                    'size-full rounded-lg drop-shadow-md',
                    item.key === selectedKey
                      ? 'border-4 border-panel-text-important'
                      : 'border-2 border-panel-border',
                  )}
                  linkToImage
                  zoomOnHover
                  overlayOnHover
                >
                  {item.isPreferred && (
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
        show={showUploadModal}
        onClose={closeUploadModal}
        id={id}
        type={uploadType}
        entitySource={entitySource}
        entityType={entityType}
        imageType={tabType}
        nested
      />

      <ConfirmationPromptModal
        show={showDeleteConfirm}
        title={`Delete ${imageLabel}`}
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

export default ModalImagesTab;
