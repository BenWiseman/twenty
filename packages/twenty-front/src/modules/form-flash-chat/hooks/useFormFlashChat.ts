import { isErrorLike } from '@apollo/client/errors';
import { useApolloClient } from '@apollo/client/react';
import { useLingui } from '@lingui/react/macro';
import { isNonEmptyString } from '@sniptt/guards';
import { useStore } from 'jotai';
import { useState } from 'react';
import { isDefined } from 'twenty-shared/utils';
import { v4 } from 'uuid';

import { getAiChatModelIdForRequest } from '@/ai-chat/utils/getAiChatModelIdForRequest';
import { useStopFormFlashChatRun } from '@/form-flash-chat/hooks/useStopFormFlashChatRun';
import { formFlashChatActiveRunComponentState } from '@/form-flash-chat/states/formFlashChatActiveRunComponentState';
import { formFlashChatIntegrationComponentState } from '@/form-flash-chat/states/formFlashChatIntegrationComponentState';
import { type FormFlashChatReply } from '@/form-flash-chat/types/FormFlashChatReply';
import { type FormFlashChatRun } from '@/form-flash-chat/types/FormFlashChatRun';
import { describeFormFlashChatFieldUpdates } from '@/form-flash-chat/utils/describeFormFlashChatFieldUpdates';
import { resolveFormFlashChatUpdate } from '@/form-flash-chat/utils/resolveFormFlashChatUpdate';
import { useAtomComponentStateCallbackState } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateCallbackState';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import {
  RunAgentMessageRole,
  RunFormFlashChatDocument,
  type RunAgentMessageInput,
} from '~/generated-metadata/graphql';
import { getErrorMessageFromApolloError } from '~/utils/get-error-message-from-apollo-error.util';

const MAX_HISTORY_MESSAGES = 48;

export const useFormFlashChat = () => {
  const { t } = useLingui();
  const apolloClient = useApolloClient();
  const store = useStore();
  const stopFormFlashChatRun = useStopFormFlashChatRun();
  const activeRunAtom = useAtomComponentStateCallbackState(
    formFlashChatActiveRunComponentState,
  );
  const integrationAtom = useAtomComponentStateCallbackState(
    formFlashChatIntegrationComponentState,
  );
  const isRunning = isDefined(
    useAtomComponentStateValue(formFlashChatActiveRunComponentState),
  );
  const [reply, setReply] = useState<FormFlashChatReply | null>(null);
  const [history, setHistory] = useState<RunAgentMessageInput[]>([]);

  const isActiveRun = (run: FormFlashChatRun) =>
    store.get(activeRunAtom) === run;

  const finishRun = ({
    run,
    runReply,
  }: {
    run: FormFlashChatRun;
    runReply: Omit<FormFlashChatReply, 'runId' | 'isStopped'>;
  }) => {
    if (!isActiveRun(run)) {
      return;
    }

    store.set(activeRunAtom, null);
    setReply({ ...runReply, runId: run.runId, isStopped: false });
  };

  const sendMessage = async (text: string) => {
    const integration = store.get(integrationAtom);
    const content = text.trim();

    if (
      !isDefined(integration) ||
      isDefined(store.get(activeRunAtom)) ||
      !isNonEmptyString(content)
    ) {
      return;
    }

    const { formType, editableFields, values, validationErrors, context } =
      integration;
    const userMessage = { role: RunAgentMessageRole.user, content };
    const run: FormFlashChatRun = {
      runId: v4(),
      abortController: new AbortController(),
      valuesKnownToAssistant: values,
    };

    store.set(activeRunAtom, run);
    setReply(null);

    try {
      const { data } = await apolloClient.mutate({
        mutation: RunFormFlashChatDocument,
        variables: {
          input: {
            runId: run.runId,
            formType,
            messages: [...history.slice(-MAX_HISTORY_MESSAGES), userMessage],
            form: { editableFields, values, validationErrors, context },
            modelId: getAiChatModelIdForRequest(store),
          },
        },
        context: { fetchOptions: { signal: run.abortController.signal } },
      });
      if (!isActiveRun(run)) {
        return;
      }

      const result = data?.runFormFlashChat;

      if (!isDefined(result)) {
        finishRun({
          run,
          runReply: {
            text: '',
            fieldUpdates: [],
            error: t`The assistant could not answer.`,
          },
        });

        return;
      }

      const currentIntegration = store.get(integrationAtom) ?? integration;
      const { appliedValues, outcomes } = resolveFormFlashChatUpdate({
        update: result.formUpdate,
        editableFields: currentIntegration.editableFields,
        currentValues: currentIntegration.values,
        valuesKnownToAssistant: run.valuesKnownToAssistant,
      });

      if (Object.keys(appliedValues).length > 0) {
        currentIntegration.onUpdate(appliedValues);
      }

      const replyText = result.text?.trim() ?? '';
      const assistantContent = [
        replyText,
        describeFormFlashChatFieldUpdates(outcomes),
      ]
        .filter(isNonEmptyString)
        .join('\n\n');

      if (isNonEmptyString(assistantContent)) {
        setHistory((currentHistory) => [
          ...currentHistory,
          userMessage,
          { role: RunAgentMessageRole.assistant, content: assistantContent },
        ]);
      }

      finishRun({
        run,
        runReply: {
          text: replyText,
          fieldUpdates: outcomes,
          error: result.success
            ? null
            : (result.error ?? t`The assistant could not answer.`),
        },
      });
    } catch (error) {
      finishRun({
        run,
        runReply: {
          text: '',
          fieldUpdates: [],
          error: isErrorLike(error)
            ? getErrorMessageFromApolloError(error)
            : t`The assistant could not answer.`,
        },
      });
    }
  };

  const stop = () => {
    const run = stopFormFlashChatRun();

    if (!isDefined(run)) {
      return;
    }

    setReply({
      runId: run.runId,
      text: '',
      fieldUpdates: [],
      error: null,
      isStopped: true,
    });
  };

  return {
    reply,
    isRunning,
    sendMessage,
    stop,
    dismissReply: () => setReply(null),
  };
};
