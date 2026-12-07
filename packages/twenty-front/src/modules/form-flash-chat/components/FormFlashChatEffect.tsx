import { useEffect } from 'react';

import { useStopFormFlashChatRun } from '@/form-flash-chat/hooks/useStopFormFlashChatRun';
import { formFlashChatIntegrationComponentState } from '@/form-flash-chat/states/formFlashChatIntegrationComponentState';
import { type FormFlashChatIntegration } from '@/form-flash-chat/types/FormFlashChatIntegration';
import { useSetAtomComponentState } from '@/ui/utilities/state/jotai/hooks/useSetAtomComponentState';

type FormFlashChatEffectProps = {
  integration: FormFlashChatIntegration;
};

export const FormFlashChatEffect = ({
  integration,
}: FormFlashChatEffectProps) => {
  const setFormFlashChatIntegration = useSetAtomComponentState(
    formFlashChatIntegrationComponentState,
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
