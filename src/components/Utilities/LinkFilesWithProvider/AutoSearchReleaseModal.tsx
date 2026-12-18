import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { mdiCog, mdiInformationVariantCircleOutline, mdiLoading } from '@mdi/js';
import { Icon } from '@mdi/react';
import { useImmer } from 'use-immer';

import ProviderConfigurationModal from '@/components/Dialogs/ProviderConfigurationModal';
import ProviderInfoModal from '@/components/Dialogs/ProviderInfoModal';
import DnDList from '@/components/DnDList/DnDList';
import Button from '@/components/Input/Button';
import Checkbox from '@/components/Input/Checkbox';
import ModalPanel from '@/components/Panels/ModalPanel';
import { useReleaseInfoProvidersQuery } from '@/core/react-query/release-info/queries';
import { hideProviderInfo, showProviderInfo } from '@/core/slices/modals/providerInfo';
import { useDispatch, useSelector } from '@/core/store';
import useToggleModalKeybinds from '@/hooks/useToggleModalKeybinds';

import type { ManualLinkProviderType } from '@/core/types/utilities/link-files-with-providers';
import type { DropResult } from '@hello-pangea/dnd';

type Props = {
  initialProviders: ManualLinkProviderType[];
  onClose: () => void;
  onUpdateProviders: (providers: ManualLinkProviderType[]) => void;
  show: boolean;
};

const AutoSearchReleaseModal = (props: Props) => {
  const { initialProviders, onClose, onUpdateProviders, show } = props;
  const dispatch = useDispatch();
  const { show: showProviderInfoModal } = useSelector(state => state.modals.providerInfo);

  const providersQuery = useReleaseInfoProvidersQuery(true, show);
  const providerMap = useMemo(() => {
    if (!providersQuery.data) return {};
    return Object.fromEntries(providersQuery.data.map(provider => [provider.ID, provider]));
  }, [providersQuery.data]);

  const [configProviderId, setConfigProviderId] = useState<string>();
  const [providers, setProviders] = useImmer<ManualLinkProviderType[]>([]);

  useEffect(() => {
    if (!providersQuery.data) return;

    if (!show) {
      dispatch(hideProviderInfo());
      return;
    }

    const newProviders: ManualLinkProviderType[] = [];
    const addedProviderIds = new Set<string>();

    initialProviders.forEach((provider) => {
      if (Object.keys(providerMap).includes(provider.id)) {
        newProviders.push(provider);
        addedProviderIds.add(provider.id);
      }
    });

    providersQuery.data.forEach((provider) => {
      if (!addedProviderIds.has(provider.ID)) {
        newProviders.push({
          id: provider.ID,
          enabled: false,
        });
        addedProviderIds.add(provider.ID);
      }
    });

    setProviders(newProviders);
  }, [initialProviders, setProviders, providerMap, providersQuery.data, show, dispatch]);

  const onDragEnd = (result: DropResult) => {
    if (!result.destination || result.destination.index === result.source.index) {
      return;
    }

    setProviders((draftState) => {
      const [reorderedItem] = draftState.splice(result.source.index, 1);
      draftState.splice(result.destination!.index, 0, reorderedItem);
    });
  };

  const handleToggle = (event: ChangeEvent<HTMLInputElement>) => {
    const { checked, id } = event.target;

    setProviders((draftState) => {
      const item = draftState.find(provider => provider.id === id);
      if (item) item.enabled = checked;
    });
  };

  const handleSearch = () => {
    if (!show) return;
    onUpdateProviders(providers);
    onClose();
  };

  const handleShowInfoModal = (providerId: string) => {
    if (!providerMap[providerId]) return;
    dispatch(showProviderInfo(providerMap[providerId]));
  };

  useToggleModalKeybinds(show && !showProviderInfoModal && !configProviderId, 'modal');
  useToggleModalKeybinds(!show, 'primary');
  useHotkeys(
    'escape',
    () => {
      if (show) onClose();
    },
    { scopes: 'modal' },
  );
  useHotkeys('enter', handleSearch, { scopes: 'modal' });

  return (
    <ModalPanel
      show={show}
      size="sm"
      onRequestClose={onClose}
      header="Auto Search for Release Info"
    >
      <div className="flex flex-col gap-y-2">
        <div className="mt-2 flex justify-between">
          <span className="flex gap-x-1.5">
            Release Providers
            <span className="self-center text-xs opacity-65">(Drag to Reorder)</span>
          </span>
        </div>
        <div className="mt-2 flex min-h-10 rounded-lg border border-panel-border bg-panel-input px-4 py-2">
          {!providersQuery.isSuccess && (
            <div className="flex grow items-center justify-center">
              <Icon className="text-panel-text-primary" path={mdiLoading} size={1} spin={0.5} />
            </div>
          )}
          {providersQuery.isSuccess && (
            <DnDList onDragEnd={onDragEnd}>
              {providers.map((provider, index) => (
                {
                  key: provider.id,
                  item: (
                    <Checkbox
                      autoFocus={index === 0}
                      id={provider.id}
                      isChecked={provider.enabled}
                      onChange={handleToggle}
                      labelRight
                      justify
                      className="grow"
                      labelClassName="grow"
                      label={
                        <>
                          <span className="flex grow gap-x-1.5">
                            {providerMap[provider.id].Name}
                            <span className="self-center text-xs opacity-65">
                              (
                              {providerMap[provider.id].Plugin.Name}
                              )
                            </span>
                          </span>
                          <span className="flex gap-x-1">
                            {providerMap[provider.id].Configuration && (
                              <Button
                                id={`${provider.id}-config`}
                                onClick={() => setConfigProviderId(provider.id)}
                                className="text-button-primary"
                              >
                                <Icon path={mdiCog} size={1} />
                              </Button>
                            )}
                            <Button
                              id={`${provider.id}-info`}
                              onClick={() => handleShowInfoModal(provider.id)}
                              className="text-button-primary"
                            >
                              <Icon path={mdiInformationVariantCircleOutline} size={1} />
                            </Button>
                          </span>
                        </>
                      }
                    />
                  ),
                }
              ))}
            </DnDList>
          )}
        </div>
        <div className="mt-1 text-sm text-panel-text opacity-65">
          Enabled providers in the manual linking process, in priority order.
        </div>
      </div>
      <div className="flex justify-end gap-x-3 font-semibold">
        <Button
          onClick={onClose}
          buttonType="secondary"
          className="px-5 py-2"
          keybinding="Esc"
        >
          Cancel
        </Button>
        <Button
          onClick={handleSearch}
          buttonType="primary"
          className="px-5 py-2"
          disabled={!providersQuery.isSuccess || !providers.length}
          keybinding="Enter"
        >
          Search
        </Button>
      </div>

      {show && <ProviderInfoModal />}
      <ProviderConfigurationModal
        onClose={() => setConfigProviderId(undefined)}
        provider={configProviderId ? providerMap[configProviderId] : undefined}
      />
    </ModalPanel>
  );
};

export default AutoSearchReleaseModal;
