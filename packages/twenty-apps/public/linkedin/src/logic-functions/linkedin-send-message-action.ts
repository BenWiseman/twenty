import { isNonEmptyString, isString } from '@sniptt/guards';
import { defineLogicFunction } from 'twenty-sdk/define';
import {
  type InputJsonSchema,
  jsonSchemaToInputSchema,
  type LogicFunctionExecutionContext,
} from 'twenty-sdk/logic-function';

import { LINKEDIN_SEND_MESSAGE_TIMEOUT_SECONDS } from 'src/constants/linkedin-send-message-timeout-seconds.constant';
import { LINKEDIN_SEND_MESSAGE_ACTION_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import { findLinkedinActionSender } from 'src/logic-functions/utils/find-linkedin-action-sender.util';
import { getLinkedinActionRecipientIdentifier } from 'src/logic-functions/utils/get-linkedin-action-recipient-identifier.util';
import { sendLinkedinMessageToProfile } from 'src/logic-functions/utils/send-linkedin-message-to-profile.util';

type LinkedinSendMessageActionInput = {
  connectedAccountId?: unknown;
  recipientProfileUrl?: unknown;
  messageText?: unknown;
};

type LinkedinSendMessageActionResult = {
  success: boolean;
  chatId?: string;
  messageId?: string;
  error?: string;
};

const linkedinSendMessageActionInputSchema: InputJsonSchema = {
  type: 'object',
  properties: {
    connectedAccountId: {
      type: 'string',
      label: 'Connected account ID',
      description:
        'The Twenty ID of the connected LinkedIn account to send from. Personal accounts require the workflow to run as their owner.',
    },
    recipientProfileUrl: {
      type: 'string',
      label: 'Recipient LinkedIn profile',
      description:
        'The LinkedIn profile URL of the recipient, e.g. https://www.linkedin.com/in/jane-doe, typically the LinkedIn field of a person.',
    },
    messageText: {
      type: 'string',
      label: 'Message',
      multiline: true,
      description:
        'The plain text message to send to an existing LinkedIn conversation.',
    },
  },
  required: ['connectedAccountId', 'recipientProfileUrl', 'messageText'],
  additionalProperties: false,
};

const toErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

export const linkedinSendMessageActionHandler = async (
  {
    connectedAccountId,
    recipientProfileUrl,
    messageText,
  }: LinkedinSendMessageActionInput,
  context: Pick<LogicFunctionExecutionContext, 'userWorkspaceId'>,
): Promise<LinkedinSendMessageActionResult> => {
  if (!isString(messageText) || !isNonEmptyString(messageText.trim())) {
    return { success: false, error: 'messageText is required.' };
  }

  const recipientProfileIdentifier =
    getLinkedinActionRecipientIdentifier(recipientProfileUrl);

  if (!isNonEmptyString(recipientProfileIdentifier)) {
    return {
      success: false,
      error: `"${String(recipientProfileUrl ?? '')}" is not a LinkedIn profile URL.`,
    };
  }

  try {
    const actionSender = await findLinkedinActionSender({
      connectedAccountId,
      context,
    });

    if ('error' in actionSender) {
      return { success: false, error: actionSender.error };
    }

    const { chatId, messageId } = await sendLinkedinMessageToProfile({
      ...actionSender,
      profileIdentifier: recipientProfileIdentifier,
      text: messageText,
    });

    return { success: true, chatId, messageId };
  } catch (error) {
    return { success: false, error: toErrorMessage(error) };
  }
};

export default defineLogicFunction({
  universalIdentifier: LINKEDIN_SEND_MESSAGE_ACTION_UNIVERSAL_IDENTIFIER,
  name: 'linkedin-send-message-action',
  description:
    'Sends a LinkedIn message to an existing conversation with a profile from a connected LinkedIn account.',
  timeoutSeconds: LINKEDIN_SEND_MESSAGE_TIMEOUT_SECONDS,
  workflowActionTriggerSettings: {
    label: 'Send LinkedIn Message',
    icon: 'IconBrandLinkedin',
    inputSchema: jsonSchemaToInputSchema(linkedinSendMessageActionInputSchema),
    outputSchema: [
      {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          chatId: { type: 'string' },
          messageId: { type: 'string' },
          error: { type: 'string' },
        },
      },
    ],
  },
  handler: linkedinSendMessageActionHandler,
});
