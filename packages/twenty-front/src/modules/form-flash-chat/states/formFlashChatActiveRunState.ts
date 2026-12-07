import { type FormFlashChatRun } from '@/form-flash-chat/types/FormFlashChatRun';
import { createAtomState } from '@/ui/utilities/state/jotai/utils/createAtomState';

export const formFlashChatActiveRunState =
  createAtomState<FormFlashChatRun | null>({
    key: 'formFlashChatActiveRunState',
    defaultValue: null,
  });
