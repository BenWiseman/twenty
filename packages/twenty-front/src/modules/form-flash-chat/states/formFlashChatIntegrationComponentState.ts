import { FormFlashChatComponentInstanceContext } from '@/form-flash-chat/contexts/FormFlashChatComponentInstanceContext';
import { type FormFlashChatIntegration } from '@/form-flash-chat/types/FormFlashChatIntegration';
import { createAtomComponentState } from '@/ui/utilities/state/jotai/utils/createAtomComponentState';

export const formFlashChatIntegrationComponentState =
  createAtomComponentState<FormFlashChatIntegration | null>({
    key: 'formFlashChatIntegrationComponentState',
    defaultValue: null,
    componentInstanceContext: FormFlashChatComponentInstanceContext,
  });
