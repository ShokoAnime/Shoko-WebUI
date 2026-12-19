import { useEffect, useEffectEvent, useRef } from 'react';
import { forEach } from 'lodash';

import {
  useAutoPreviewReleaseInfoForFileByIdMutation,
  useReleaseInfoByFileIdMutation,
  useSubmitReleaseInfoForFileByIdMutation,
} from '@/core/react-query/release-info/mutations';
import { mergeReleaseInfo } from '@/core/utilities/releaseInfoHelpers';

import type { ManualLinkType } from '@/core/types/utilities/link-files-with-providers';
import type { Updater } from 'use-immer';

const useLinkWorkflow = (
  links: ManualLinkType[],
  setLinks: Updater<Record<number, ManualLinkType>>,
) => {
  const { mutateAsync: searchReleaseInfo } = useAutoPreviewReleaseInfoForFileByIdMutation();
  const { mutateAsync: submitReleaseInfo } = useSubmitReleaseInfoForFileByIdMutation();
  const { mutateAsync: fetchReleaseInfo } = useReleaseInfoByFileIdMutation();

  // useRef avoids re-renders — these Sets track in-flight API calls (bookkeeping only, not UI state)
  const inFlight = useRef({
    searching: new Set<number>(),
    submitting: new Set<number>(),
    fetching: new Set<number>(),
  });
  // The effect can run with a link whose request has just ended, before the new state has rendered. Every real state
  // change creates a new object, so one that was sent already is never sent again.
  const sent = useRef(new WeakSet<ManualLinkType>());

  // A link can be removed while its request is still running, by cancelling it first
  const updateLink = (id: number, recipe: (link: ManualLinkType) => void) => {
    setLinks((draft) => {
      if (draft[id]) recipe(draft[id]);
    });
  };

  const processSearch = useEffectEvent((link: ManualLinkType) => {
    if (inFlight.current.searching.has(link.id) || sent.current.has(link)) return;
    inFlight.current.searching.add(link.id);
    sent.current.add(link);

    const enabledReleaseProviders = link.providers
      .filter(provider => provider.enabled)
      .map(provider => provider.id);
    if (!enabledReleaseProviders.length) {
      inFlight.current.searching.delete(link.id);
      updateLink(link.id, (draftLink) => {
        draftLink.state = 'init';
      });
      return;
    }

    searchReleaseInfo({ fileId: link.file.ID, providerIDs: enabledReleaseProviders })
      .then((data) => {
        if (!data) {
          updateLink(link.id, (draftLink) => {
            draftLink.state = 'init';
          });
          return;
        }

        updateLink(link.id, (draftLink) => {
          draftLink.release = mergeReleaseInfo(data, link.release);
          draftLink.state = 'ready';
        });
      })
      .catch(() => {
        updateLink(link.id, (draftLink) => {
          draftLink.state = 'init';
        });
      })
      .finally(() => inFlight.current.searching.delete(link.id));
  });

  const processSubmit = useEffectEvent((link: ManualLinkType) => {
    if (inFlight.current.submitting.has(link.id) || sent.current.has(link)) return;
    inFlight.current.submitting.add(link.id);
    sent.current.add(link);

    submitReleaseInfo({ fileId: link.file.ID, release: link.release })
      .then(() => {
        updateLink(link.id, (draftLink) => {
          draftLink.state = 'submitted';
        });
      })
      .catch(() => {
        updateLink(link.id, (draftLink) => {
          draftLink.state = 'ready';
        });
      })
      .finally(() => inFlight.current.submitting.delete(link.id));
  });

  const processLinked = useEffectEvent((link: ManualLinkType) => {
    if (inFlight.current.fetching.has(link.id) || sent.current.has(link)) return;
    inFlight.current.fetching.add(link.id);
    sent.current.add(link);

    fetchReleaseInfo(link.file.ID)
      .then((data) => {
        if (!data) {
          updateLink(link.id, (draftLink) => {
            draftLink.state = 'init';
          });
          return;
        }

        updateLink(link.id, (draftLink) => {
          draftLink.release = data;
          draftLink.state = 'ready';
        });
      })
      .catch(() => {
        updateLink(link.id, (draftLink) => {
          draftLink.state = 'init';
        });
      })
      .finally(() => inFlight.current.fetching.delete(link.id));
  });

  useEffect(() => {
    if (!links.length) return;

    links.forEach((link) => {
      if (link.state === 'searching') {
        processSearch(link);
      } else if (link.state === 'submitting') {
        processSubmit(link);
      } else if (link.state === 'fetching') {
        processLinked(link);
      }
    });
  }, [links]);

  const cancelActiveWork = () => {
    setLinks((draft) => {
      forEach(Object.values(draft), (draftLink) => {
        if (draftLink.state === 'submitting') draftLink.state = 'ready';
        else if (['searching', 'fetching'].includes(draftLink.state)) draftLink.state = 'init';
      });
    });
  };

  return { cancelActiveWork };
};

export default useLinkWorkflow;
