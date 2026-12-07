import { act, renderHook } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { type ReactNode } from 'react';

import { useFormFlashChat } from '@/form-flash-chat/hooks/useFormFlashChat';
import { formFlashChatIntegrationState } from '@/form-flash-chat/states/formFlashChatIntegrationState';
import { type FormFlashChatIntegration } from '@/form-flash-chat/types/FormFlashChatIntegration';
import { FormFlashChatFormType } from '~/generated-metadata/graphql';

const mockMutate = jest.fn();

jest.mock('@apollo/client/react', () => ({
  ...jest.requireActual('@apollo/client/react'),
  useApolloClient: () => ({ mutate: mockMutate }),
}));

const buildDeferred = <TValue,>() => {
  let resolve: (value: TValue) => void = () => {};
  let reject: (error: unknown) => void = () => {};
  const promise = new Promise<TValue>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });

  return { promise, resolve, reject };
};

const buildIntegration = ({
  values,
  onUpdate = jest.fn(),
}: {
  values: Record<string, string | null>;
  onUpdate?: jest.Mock;
}): FormFlashChatIntegration => ({
  formType: FormFlashChatFormType.VALIDATION_RULE,
  editableFields: [
    { name: 'expression', label: 'Condition', type: 'TEXT', isNullable: false },
    { name: 'message', label: 'Message', type: 'TEXT', isNullable: false },
  ],
  values,
  validationErrors: [],
  context: {},
  onUpdate,
});

const renderFormFlashChat = (integration: FormFlashChatIntegration) => {
  const store = createStore();

  store.set(formFlashChatIntegrationState.atom, integration);

  const { result } = renderHook(() => useFormFlashChat(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    ),
  });

  return {
    result,
    editForm: (nextIntegration: FormFlashChatIntegration) =>
      store.set(formFlashChatIntegrationState.atom, nextIntegration),
  };
};

const startRun = () => {
  const runResult = buildDeferred<{
    data: {
      runFormFlashChat: {
        success: boolean;
        text: string;
        error: string | null;
        formUpdate: Record<string, string | null>;
      };
    };
  }>();

  mockMutate.mockImplementation(({ variables }) =>
    'formType' in variables.input ? runResult.promise : Promise.resolve({}),
  );

  return {
    finish: ({
      text,
      formUpdate = {},
    }: {
      text: string;
      formUpdate?: Record<string, string | null>;
    }) =>
      act(async () => {
        runResult.resolve({
          data: {
            runFormFlashChat: { success: true, text, error: null, formUpdate },
          },
        });
      }),
    fail: (error: unknown) =>
      act(async () => {
        runResult.reject(error);
      }),
  };
};

const sendMessage = ({
  result,
  text,
}: {
  result: { current: ReturnType<typeof useFormFlashChat> };
  text: string;
}) =>
  act(async () => {
    void result.current.sendMessage(text);
  });

const findStopCall = () =>
  mockMutate.mock.calls.find(
    ([{ variables }]) => !('formType' in variables.input),
  );

describe('useFormFlashChat', () => {
  beforeEach(() => {
    mockMutate.mockReset();
  });

  it('should apply the returned update to a field the person did not edit', async () => {
    const onUpdate = jest.fn();
    const run = startRun();
    const { result } = renderFormFlashChat(
      buildIntegration({ values: { expression: 'a', message: 'm' }, onUpdate }),
    );

    await sendMessage({ result, text: 'Require an amount' });
    await run.finish({
      text: 'Done.',
      formUpdate: { expression: 'isDefined(amount)' },
    });

    expect(onUpdate).toHaveBeenCalledTimes(1);
    expect(onUpdate).toHaveBeenCalledWith({ expression: 'isDefined(amount)' });
    expect(result.current.reply).toMatchObject({
      text: 'Done.',
      fieldUpdates: [{ fieldName: 'expression', status: 'APPLIED' }],
    });
    expect(result.current.isRunning).toBe(false);
  });

  it('should keep a field the person edited while the assistant worked', async () => {
    const onUpdate = jest.fn();
    const run = startRun();
    const { result, editForm } = renderFormFlashChat(
      buildIntegration({ values: { expression: 'a', message: 'm' }, onUpdate }),
    );

    await sendMessage({ result, text: 'Require an amount' });
    editForm(
      buildIntegration({
        values: { expression: 'typed', message: 'm' },
        onUpdate,
      }),
    );
    await run.finish({
      text: 'Done.',
      formUpdate: { expression: 'isDefined(amount)' },
    });

    expect(onUpdate).not.toHaveBeenCalled();
    expect(result.current.reply).toMatchObject({
      fieldUpdates: [
        { fieldName: 'expression', status: 'REJECTED_EDITED_BY_USER' },
      ],
    });
  });

  it('should drop the result of a stopped run', async () => {
    const onUpdate = jest.fn();
    const run = startRun();
    const { result } = renderFormFlashChat(
      buildIntegration({ values: { expression: 'a', message: 'm' }, onUpdate }),
    );

    await sendMessage({ result, text: 'Require an amount' });
    act(() => result.current.stop());
    await run.finish({
      text: 'Done.',
      formUpdate: { expression: 'isDefined(amount)' },
    });

    expect(findStopCall()).toBeDefined();
    expect(onUpdate).not.toHaveBeenCalled();
    expect(result.current.isRunning).toBe(false);
    expect(result.current.reply).toMatchObject({ isStopped: true });
  });

  it('should show the error of a failed run and free the input', async () => {
    const run = startRun();
    const { result } = renderFormFlashChat(
      buildIntegration({ values: { expression: 'a', message: 'm' } }),
    );

    await sendMessage({ result, text: 'Require an amount' });
    await run.fail(new Error('Network down'));

    expect(result.current.isRunning).toBe(false);
    expect(result.current.reply?.error).toEqual(expect.any(String));
  });

  it('should send the earlier exchange and its outcome with the next message', async () => {
    const firstRun = startRun();
    const { result } = renderFormFlashChat(
      buildIntegration({ values: { expression: 'a', message: 'm' } }),
    );

    await sendMessage({ result, text: 'Require an amount' });
    await firstRun.finish({
      text: 'Done.',
      formUpdate: { expression: 'isDefined(amount)' },
    });

    startRun();
    await sendMessage({ result, text: 'Also require a close date' });

    const [{ variables }] = mockMutate.mock.calls.at(-1);

    expect(variables.input.messages).toEqual([
      { role: 'user', content: 'Require an amount' },
      {
        role: 'assistant',
        content: 'Done.\n\n[Form updates: expression applied]',
      },
      { role: 'user', content: 'Also require a close date' },
    ]);
  });
});
