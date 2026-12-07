import { type FormFlashChatIntegration } from '@/form-flash-chat/types/FormFlashChatIntegration';
import { createAtomState } from '@/ui/utilities/state/jotai/utils/createAtomState';

export const formFlashChatIntegrationState =
  createAtomState<FormFlashChatIntegration | null>({
    key: 'formFlashChatIntegrationState',
    defaultValue: null,
  });
