import { useApolloClient } from '@apollo/client/react';
import { useStore } from 'jotai';
import { useCallback } from 'react';
import { isDefined } from 'twenty-shared/utils';

import { formFlashChatActiveRunComponentState } from '@/form-flash-chat/states/formFlashChatActiveRunComponentState';
import { type FormFlashChatRun } from '@/form-flash-chat/types/FormFlashChatRun';
import { useAtomComponentStateCallbackState } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateCallbackState';
import { StopGenerateDocument } from '~/generated-metadata/graphql';

export const useStopFormFlashChatRun = () => {
  const apolloClient = useApolloClient();
  const store = useStore();
  const activeRunAtom = useAtomComponentStateCallbackState(
    formFlashChatActiveRunComponentState,
  );

  return useCallback((): FormFlashChatRun | null => {
    const run = store.get(activeRunAtom);

    if (!isDefined(run)) {
      return null;
    }

    store.set(activeRunAtom, null);
    run.abortController.abort();
    apolloClient
      .mutate({
        mutation: StopGenerateDocument,
        variables: { input: { runId: run.runId } },
      })
      .catch(() => {});

    return run;
  }, [activeRunAtom, apolloClient, store]);
};
