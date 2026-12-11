import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';

const useFieldId = (path: string, suffix = '') => {
  const { source } = useDynamicUiContext();
  return `dynamic-ui-${source.id}-${path}${suffix}`;
};

export default useFieldId;
