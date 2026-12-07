import { useId } from 'react';
import { PermissionFlagType } from 'twenty-shared/constants';
import { FeatureFlagKey } from 'twenty-shared/types';

import { FormFlashChatPanel } from '@/form-flash-chat/components/FormFlashChatPanel';
import { FormFlashChatComponentInstanceContext } from '@/form-flash-chat/contexts/FormFlashChatComponentInstanceContext';
import { type FormFlashChatIntegration } from '@/form-flash-chat/types/FormFlashChatIntegration';
import { useHasPermissionFlag } from '@/settings/roles/hooks/useHasPermissionFlag';
import { useIsFeatureEnabled } from '@/workspace/hooks/useIsFeatureEnabled';

type FormFlashChatProps = {
  integration: FormFlashChatIntegration;
};

export const FormFlashChat = ({ integration }: FormFlashChatProps) => {
  const instanceId = `form-flash-chat-${useId()}`;
  const hasAiPermission = useHasPermissionFlag(PermissionFlagType.AI);
  const isFormFlashChatEnabled = useIsFeatureEnabled(
    FeatureFlagKey.IS_FORM_FLASH_CHAT_ENABLED,
  );

  if (!hasAiPermission || !isFormFlashChatEnabled) {
    return null;
  }

  return (
    <FormFlashChatComponentInstanceContext.Provider value={{ instanceId }}>
      <FormFlashChatPanel integration={integration} />
    </FormFlashChatComponentInstanceContext.Provider>
  );
};
