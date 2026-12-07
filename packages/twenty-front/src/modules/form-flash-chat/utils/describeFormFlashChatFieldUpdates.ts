import { doNotTranslate } from 'twenty-shared/i18n';

import { type FormFlashChatFieldUpdateOutcome } from '@/form-flash-chat/types/FormFlashChatFieldUpdateOutcome';

const describeFieldUpdate = ({
  fieldName,
  status,
}: FormFlashChatFieldUpdateOutcome): string =>
  status === 'APPLIED'
    ? doNotTranslate(`${fieldName} applied`)
    : doNotTranslate(`${fieldName} rejected, the person had edited it`);

export const describeFormFlashChatFieldUpdates = (
  fieldUpdates: FormFlashChatFieldUpdateOutcome[],
): string =>
  fieldUpdates.length === 0
    ? ''
    : doNotTranslate(
        `[Form updates: ${fieldUpdates.map(describeFieldUpdate).join('; ')}]`,
      );
