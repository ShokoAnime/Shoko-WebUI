import { mdiAlertCircleOutline, mdiCheckAll, mdiCheckCircleOutline, mdiLoading } from '@mdi/js';

const linkStateAttributes = {
  init: {
    className: 'text-panel-text-warning',
    icon: mdiAlertCircleOutline,
    text: 'Waiting for user action',
  },
  searching: {
    className: 'text-panel-text-primary',
    icon: mdiLoading,
    text: 'Searching for a match...',
  },
  ready: {
    className: 'text-panel-text-important',
    icon: mdiCheckCircleOutline,
    text: 'Ready for submission',
  },
  submitting: {
    className: 'text-panel-text-primary',
    icon: mdiLoading,
    text: 'Submitting match...',
  },
  submitted: {
    className: 'text-panel-text-important',
    icon: mdiCheckAll,
    text: 'Completed',
  },
  fetching: {
    className: 'text-panel-text-primary',
    icon: mdiLoading,
    text: 'Retrieving existing release info...',
  },
} as const;

export default linkStateAttributes;
