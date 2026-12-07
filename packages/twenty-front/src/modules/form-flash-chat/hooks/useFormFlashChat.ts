import { isErrorLike } from '@apollo/client/errors';
import { useApolloClient } from '@apollo/client/react';
import { useLingui } from '@lingui/react/macro';
import { isNonEmptyString } from '@sniptt/guards';
import { useStore } from 'jotai';
import { useState } from 'react';
import { isDefined } from 'twenty-shared/utils';
import { v4 } from 'uuid';

import { getAiChatModelIdForRequest } from '@/ai-chat/utils/getAiChatModelIdForRequest';
import { formFlashChatActiveRunState } from '@/form-flash-chat/states/formFlashChatActiveRunState';
import { formFlashChatIntegrationState } from '@/form-flash-chat/states/formFlashChatIntegrationState';
import { type FormFlashChatReply } from '@/form-flash-chat/types/FormFlashChatReply';
import { type FormFlashChatRun } from '@/form-flash-chat/types/FormFlashChatRun';
import { useStopFormFlashChatRun } from '@/form-flash-chat/hooks/useStopFormFlashChatRun';
import { describeFormFlashChatFieldUpdates } from '@/form-flash-chat/utils/describeFormFlashChatFieldUpdates';
import { resolveFormFlashChatUpdate } from '@/form-flash-chat/utils/resolveFormFlashChatUpdate';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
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
  const isRunning = isDefined(useAtomStateValue(formFlashChatActiveRunState));
  const [reply, setReply] = useState<FormFlashChatReply | null>(null);
  const [history, setHistory] = useState<RunAgentMessageInput[]>([]);

  const isActiveRun = (run: FormFlashChatRun) =>
    store.get(formFlashChatActiveRunState.atom) === run;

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

    store.set(formFlashChatActiveRunState.atom, null);
    setReply({ ...runReply, runId: run.runId, isStopped: false });
  };

  const sendMessage = async (text: string) => {
    const integration = store.get(formFlashChatIntegrationState.atom);
    const content = text.trim();

    if (
      !isDefined(integration) ||
      isDefined(store.get(formFlashChatActiveRunState.atom)) ||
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

    store.set(formFlashChatActiveRunState.atom, run);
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

      const currentIntegration =
        store.get(formFlashChatIntegrationState.atom) ?? integration;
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
