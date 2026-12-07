import {
  type FormFlashChatEditableField,
  type FormFlashChatForm,
} from 'twenty-shared/ai';

import { type FormFlashChatFieldUpdateOutcome } from '@/form-flash-chat/types/FormFlashChatFieldUpdateOutcome';

type FormFlashChatValues = FormFlashChatForm['values'];

export const resolveFormFlashChatUpdate = ({
  update,
  editableFields,
  currentValues,
  valuesKnownToAssistant,
}: {
  update: FormFlashChatValues;
  editableFields: FormFlashChatEditableField[];
  currentValues: FormFlashChatValues;
  valuesKnownToAssistant: FormFlashChatValues;
}): {
  appliedValues: FormFlashChatValues;
  outcomes: FormFlashChatFieldUpdateOutcome[];
} => {
  const outcomes = Object.keys(update).map(
    (fieldName): FormFlashChatFieldUpdateOutcome => ({
      fieldName,
      label:
        editableFields.find(({ name }) => name === fieldName)?.label ??
        fieldName,
      status:
        (currentValues[fieldName] ?? null) ===
        (valuesKnownToAssistant[fieldName] ?? null)
          ? 'APPLIED'
          : 'REJECTED_EDITED_BY_USER',
    }),
  );

  return {
    appliedValues: Object.fromEntries(
      outcomes
        .filter(({ status }) => status === 'APPLIED')
        .map(({ fieldName }) => [fieldName, update[fieldName]]),
    ),
    outcomes,
  };
};
