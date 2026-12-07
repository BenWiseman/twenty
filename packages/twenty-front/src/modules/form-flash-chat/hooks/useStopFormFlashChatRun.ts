import { useApolloClient } from '@apollo/client/react';
import { useStore } from 'jotai';
import { useCallback } from 'react';
import { isDefined } from 'twenty-shared/utils';

import { formFlashChatActiveRunState } from '@/form-flash-chat/states/formFlashChatActiveRunState';
import { type FormFlashChatRun } from '@/form-flash-chat/types/FormFlashChatRun';
import { StopGenerateDocument } from '~/generated-metadata/graphql';

export const useStopFormFlashChatRun = () => {
  const apolloClient = useApolloClient();
  const store = useStore();

  return useCallback((): FormFlashChatRun | null => {
    const run = store.get(formFlashChatActiveRunState.atom);

    if (!isDefined(run)) {
      return null;
    }

    store.set(formFlashChatActiveRunState.atom, null);
    run.abortController.abort();
    apolloClient
      .mutate({
        mutation: StopGenerateDocument,
        variables: { input: { runId: run.runId } },
      })
      .catch(() => {});

    return run;
  }, [apolloClient, store]);
};
