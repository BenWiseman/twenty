import { useEffect } from 'react';

import { useStopFormFlashChatRun } from '@/form-flash-chat/hooks/useStopFormFlashChatRun';
import { formFlashChatIntegrationState } from '@/form-flash-chat/states/formFlashChatIntegrationState';
import { type FormFlashChatIntegration } from '@/form-flash-chat/types/FormFlashChatIntegration';
import { useSetAtomState } from '@/ui/utilities/state/jotai/hooks/useSetAtomState';

type FormFlashChatEffectProps = {
  integration: FormFlashChatIntegration;
};

export const FormFlashChatEffect = ({
  integration,
}: FormFlashChatEffectProps) => {
  const setFormFlashChatIntegration = useSetAtomState(
    formFlashChatIntegrationState,
  );
  const stopFormFlashChatRun = useStopFormFlashChatRun();

  useEffect(() => {
    setFormFlashChatIntegration(integration);
  }, [integration, setFormFlashChatIntegration]);

  useEffect(
    () => () => {
      stopFormFlashChatRun();
    },
    [stopFormFlashChatRun],
  );

  return null;
};
