import { type FormFlashChatForm } from 'twenty-shared/ai';

import { type FormFlashChatFormType } from '~/generated-metadata/graphql';

export type FormFlashChatIntegration = FormFlashChatForm & {
  formType: FormFlashChatFormType;
  onUpdate: (update: FormFlashChatForm['values']) => void;
};
