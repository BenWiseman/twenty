import { useEffect } from 'react';

import { formFlashChatIntegrationState } from '@/form-flash-chat/states/formFlashChatIntegrationState';
import { type FormFlashChatIntegration } from '@/form-flash-chat/types/FormFlashChatIntegration';
import { useSetAtomState } from '@/ui/utilities/state/jotai/hooks/useSetAtomState';

type FormFlashChatEffectProps = {
  integration: FormFlashChatIntegration;
  onUnmount: () => void;
};

export const FormFlashChatEffect = ({
  integration,
  onUnmount,
}: FormFlashChatEffectProps) => {
  const setFormFlashChatIntegration = useSetAtomState(
    formFlashChatIntegrationState,
  );

  useEffect(() => {
    setFormFlashChatIntegration(integration);
  }, [integration, setFormFlashChatIntegration]);

  useEffect(() => onUnmount, [onUnmount]);

  return null;
};
