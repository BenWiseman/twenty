import { styled } from '@linaria/react';
import { isNonEmptyString } from '@sniptt/guards';
import { PermissionFlagType } from 'twenty-shared/constants';
import { FeatureFlagKey } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';
import { themeCssVariables } from 'twenty-ui/theme';

import { FormFlashChatComposer } from '@/form-flash-chat/components/FormFlashChatComposer';
import { FormFlashChatEffect } from '@/form-flash-chat/components/FormFlashChatEffect';
import { FormFlashChatReplyCard } from '@/form-flash-chat/components/FormFlashChatReplyCard';
import { FORM_FLASH_CHAT_EXPANDED_WIDTH } from '@/form-flash-chat/constants/FormFlashChatExpandedWidth';
import { FORM_FLASH_CHAT_Z_INDEX } from '@/form-flash-chat/constants/FormFlashChatZIndex';
import { useFormFlashChat } from '@/form-flash-chat/hooks/useFormFlashChat';
import { type FormFlashChatIntegration } from '@/form-flash-chat/types/FormFlashChatIntegration';
import { useHasPermissionFlag } from '@/settings/roles/hooks/useHasPermissionFlag';
import { useIsFeatureEnabled } from '@/workspace/hooks/useIsFeatureEnabled';

const StyledContainer = styled.div`
  align-items: center;
  bottom: ${themeCssVariables.spacing[8]};
  display: flex;
  flex-direction: column;
  gap: ${themeCssVariables.spacing[2]};
  left: 50%;
  max-width: calc(100% - 2 * ${themeCssVariables.spacing[4]});
  pointer-events: none;
  position: absolute;
  transform: translateX(-50%);
  width: ${FORM_FLASH_CHAT_EXPANDED_WIDTH};
  z-index: ${FORM_FLASH_CHAT_Z_INDEX};
`;

type FormFlashChatProps = {
  integration: FormFlashChatIntegration;
};

export const FormFlashChat = ({ integration }: FormFlashChatProps) => {
  const hasAiPermission = useHasPermissionFlag(PermissionFlagType.AI);
  const isFormFlashChatEnabled = useIsFeatureEnabled(
    FeatureFlagKey.IS_FORM_FLASH_CHAT_ENABLED,
  );
  const { reply, isRunning, sendMessage, stop, dismissReply } =
    useFormFlashChat();

  if (!hasAiPermission || !isFormFlashChatEnabled) {
    return null;
  }

  const shouldShowReply =
    isDefined(reply) &&
    (isNonEmptyString(reply.text) ||
      reply.fieldUpdates.length > 0 ||
      isDefined(reply.error) ||
      reply.isStopped);

  return (
    <StyledContainer>
      <FormFlashChatEffect integration={integration} onUnmount={stop} />
      {shouldShowReply && (
        <FormFlashChatReplyCard reply={reply} onDismiss={dismissReply} />
      )}
      <FormFlashChatComposer
        isRunning={isRunning}
        onSend={sendMessage}
        onStop={stop}
      />
    </StyledContainer>
  );
};
