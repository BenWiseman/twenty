import { isErrorLike } from '@apollo/client/errors';
import { useApolloClient } from '@apollo/client/react';
import { useLingui } from '@lingui/react/macro';
import { isNonEmptyString } from '@sniptt/guards';
import { useStore } from 'jotai';
import { useCallback, useState } from 'react';
import { doNotTranslate } from 'twenty-shared/i18n';
import { isDefined } from 'twenty-shared/utils';
import { v4 } from 'uuid';

import { getAiChatModelIdForRequest } from '@/ai-chat/utils/getAiChatModelIdForRequest';
import { formFlashChatActiveRunState } from '@/form-flash-chat/states/formFlashChatActiveRunState';
import { formFlashChatIntegrationState } from '@/form-flash-chat/states/formFlashChatIntegrationState';
import { type FormFlashChatFieldUpdateOutcome } from '@/form-flash-chat/types/FormFlashChatFieldUpdateOutcome';
import { type FormFlashChatReply } from '@/form-flash-chat/types/FormFlashChatReply';
import { type FormFlashChatRun } from '@/form-flash-chat/types/FormFlashChatRun';
import { resolveFormFlashChatUpdate } from '@/form-flash-chat/utils/resolveFormFlashChatUpdate';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import {
  RunAgentMessageRole,
  RunFormFlashChatDocument,
  StopGenerateDocument,
  type RunAgentMessageInput,
} from '~/generated-metadata/graphql';
import { getErrorMessageFromApolloError } from '~/utils/get-error-message-from-apollo-error.util';

const MAX_HISTORY_MESSAGES = 48;

const describeFieldUpdate = ({
  fieldName,
  status,
}: FormFlashChatFieldUpdateOutcome): string =>
  status === 'APPLIED'
    ? doNotTranslate(`${fieldName} applied`)
    : doNotTranslate(`${fieldName} rejected, the person had edited it`);

const describeFieldUpdates = (
  fieldUpdates: FormFlashChatFieldUpdateOutcome[],
): string =>
  fieldUpdates.length === 0
    ? ''
    : doNotTranslate(
        `[Form updates: ${fieldUpdates.map(describeFieldUpdate).join('; ')}]`,
      );

export const useFormFlashChat = () => {
  const { t } = useLingui();
  const apolloClient = useApolloClient();
  const store = useStore();
  const isRunning = isDefined(useAtomStateValue(formFlashChatActiveRunState));
  const [reply, setReply] = useState<FormFlashChatReply | null>(null);
  const [history, setHistory] = useState<RunAgentMessageInput[]>([]);

  const isActiveRun = (run: FormFlashChatRun) =>
    store.get(formFlashChatActiveRunState.atom) === run;

  const finishRun = (
    run: FormFlashChatRun,
    runReply: Omit<FormFlashChatReply, 'runId' | 'isStopped'>,
  ) => {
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
        finishRun(run, {
          text: '',
          fieldUpdates: [],
          error: t`The assistant could not answer.`,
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
      const assistantContent = [replyText, describeFieldUpdates(outcomes)]
        .filter(isNonEmptyString)
        .join('\n\n');

      if (isNonEmptyString(assistantContent)) {
        setHistory((currentHistory) => [
          ...currentHistory,
          userMessage,
          { role: RunAgentMessageRole.assistant, content: assistantContent },
        ]);
      }

      finishRun(run, {
        text: replyText,
        fieldUpdates: outcomes,
        error: result.success
          ? null
          : (result.error ?? t`The assistant could not answer.`),
      });
    } catch (error) {
      finishRun(run, {
        text: '',
        fieldUpdates: [],
        error: isErrorLike(error)
          ? getErrorMessageFromApolloError(error)
          : t`The assistant could not answer.`,
      });
    }
  };

  const stop = useCallback(() => {
    const run = store.get(formFlashChatActiveRunState.atom);

    if (!isDefined(run)) {
      return;
    }

    store.set(formFlashChatActiveRunState.atom, null);
    run.abortController.abort();
    apolloClient
      .mutate({
        mutation: StopGenerateDocument,
        variables: { input: { runId: run.runId } },
      })
      .catch(() => {});
    setReply({
      runId: run.runId,
      text: '',
      fieldUpdates: [],
      error: null,
      isStopped: true,
    });
  }, [apolloClient, store]);

  return {
    reply,
    isRunning,
    sendMessage,
    stop,
    dismissReply: () => setReply(null),
  };
};
