import { type FormFlashChatFieldUpdateOutcome } from '@/form-flash-chat/types/FormFlashChatFieldUpdateOutcome';

export type FormFlashChatReply = {
  runId: string;
  text: string;
  fieldUpdates: FormFlashChatFieldUpdateOutcome[];
  error: string | null;
  isStopped: boolean;
};
