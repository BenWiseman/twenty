import { type FormFlashChatForm } from 'twenty-shared/ai';

export type FormFlashChatRun = {
  runId: string;
  abortController: AbortController;
  valuesKnownToAssistant: FormFlashChatForm['values'];
};
