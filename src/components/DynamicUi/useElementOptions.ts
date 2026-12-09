import { isAxiosError } from 'axios';
import { useDebounceValue } from 'usehooks-ts';

import { useDynamicUiContext } from '@/components/DynamicUi/DynamicUiContext';
import { useUiOptionsQuery } from '@/core/react-query/configuration/queries';
import { getOptionsPath, getRefusalMessages } from '@/core/utilities/dynamicForm';

const useElementOptions = (path: string, enabled: boolean) => {
  const { draft, source } = useDynamicUiContext();
  const [debouncedDraft] = useDebounceValue(enabled ? draft : null, 400);
  const query = useUiOptionsQuery(source, getOptionsPath(path), debouncedDraft, enabled);

  if (!query.isError) return { error: null, options: query.data };

  const messages = isAxiosError(query.error) ? getRefusalMessages(query.error.response?.data) : [];
  return { error: messages.length > 0 ? messages : ['The choices could not be loaded.'], options: undefined };
};

export default useElementOptions;
