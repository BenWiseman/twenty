import { FormFlashChatComponentInstanceContext } from '@/form-flash-chat/contexts/FormFlashChatComponentInstanceContext';
import { type FormFlashChatRun } from '@/form-flash-chat/types/FormFlashChatRun';
import { createAtomComponentState } from '@/ui/utilities/state/jotai/utils/createAtomComponentState';

export const formFlashChatActiveRunComponentState =
  createAtomComponentState<FormFlashChatRun | null>({
    key: 'formFlashChatActiveRunComponentState',
    defaultValue: null,
    componentInstanceContext: FormFlashChatComponentInstanceContext,
  });
