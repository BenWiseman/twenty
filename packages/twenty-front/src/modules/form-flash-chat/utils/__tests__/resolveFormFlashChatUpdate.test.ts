import { type FormFlashChatEditableField } from 'twenty-shared/ai';

import { resolveFormFlashChatUpdate } from '@/form-flash-chat/utils/resolveFormFlashChatUpdate';

const EDITABLE_FIELDS: FormFlashChatEditableField[] = [
  { name: 'expression', label: 'Condition', type: 'TEXT', isNullable: false },
  {
    name: 'errorFieldMetadataId',
    label: 'Show on',
    type: 'SELECT',
    isNullable: true,
    options: [{ value: 'amount-id', label: 'Amount' }],
  },
];

const VALUES = { expression: 'true', errorFieldMetadataId: null };

describe('resolveFormFlashChatUpdate', () => {
  it('should apply values to fields the person did not change', () => {
    expect(
      resolveFormFlashChatUpdate({
        update: { expression: 'false', errorFieldMetadataId: 'amount-id' },
        editableFields: EDITABLE_FIELDS,
        currentValues: VALUES,
        valuesKnownToAssistant: VALUES,
      }),
    ).toEqual({
      appliedValues: { expression: 'false', errorFieldMetadataId: 'amount-id' },
      outcomes: [
        { fieldName: 'expression', label: 'Condition', status: 'APPLIED' },
        {
          fieldName: 'errorFieldMetadataId',
          label: 'Show on',
          status: 'APPLIED',
        },
      ],
    });
  });

  it('should keep a value the person changed since the assistant read it', () => {
    expect(
      resolveFormFlashChatUpdate({
        update: { expression: 'false' },
        editableFields: EDITABLE_FIELDS,
        currentValues: { ...VALUES, expression: 'typed' },
        valuesKnownToAssistant: VALUES,
      }),
    ).toEqual({
      appliedValues: {},
      outcomes: [
        {
          fieldName: 'expression',
          label: 'Condition',
          status: 'REJECTED_EDITED_BY_USER',
        },
      ],
    });
  });
});
