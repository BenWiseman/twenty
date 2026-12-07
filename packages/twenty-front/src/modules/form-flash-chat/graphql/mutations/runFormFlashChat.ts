import { gql } from '@apollo/client';

export const RUN_FORM_FLASH_CHAT = gql`
  mutation RunFormFlashChat($input: RunFormFlashChatInput!) {
    runFormFlashChat(input: $input) {
      success
      text
      error
      formUpdate
    }
  }
`;
