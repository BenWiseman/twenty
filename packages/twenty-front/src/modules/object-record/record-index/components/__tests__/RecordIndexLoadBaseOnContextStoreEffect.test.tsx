import { act, render } from '@testing-library/react';
import { createStore, Provider as JotaiProvider } from 'jotai';

import { contextStoreCurrentViewIdComponentState } from '@/context-store/states/contextStoreCurrentViewIdComponentState';
import { contextStoreEntryIdByInstanceIdFamilyState } from '@/context-store/states/contextStoreEntryIdByInstanceIdFamilyState';
import { ContextStoreComponentInstanceContext } from '@/context-store/states/contexts/ContextStoreComponentInstanceContext';
import { RecordIndexLoadBaseOnContextStoreEffect } from '@/object-record/record-index/components/RecordIndexLoadBaseOnContextStoreEffect';

const mockLoadRecordIndexStates = jest.fn();

jest.mock(
  '@/object-record/record-index/hooks/useLoadRecordIndexStates',
  () => ({
    useLoadRecordIndexStates: () => ({
      loadRecordIndexStates: mockLoadRecordIndexStates,
    }),
  }),
);

jest.mock(
  '@/context-store/hooks/useContextStoreObjectMetadataItemOrThrow',
  () => {
    const objectMetadataItem = { id: 'object-1' };

    return {
      useContextStoreObjectMetadataItemOrThrow: () => ({ objectMetadataItem }),
    };
  },
);

jest.mock('@/views/states/selectors/viewFromViewIdFamilySelector', () => {
  const { atom } = jest.requireActual('jotai');
  const viewAtom = atom({ id: 'view-1', viewGroups: [], viewFields: [] });

  return {
    viewFromViewIdFamilySelector: { selectorFamily: () => viewAtom },
  };
});

const showPageInMainPane = ({
  store,
  pageId,
}: {
  store: ReturnType<typeof createStore>;
  pageId: string;
}) => {
  store.set(
    contextStoreEntryIdByInstanceIdFamilyState.atomFamily('main'),
    pageId,
  );
  store.set(
    contextStoreCurrentViewIdComponentState.atomFamily({ instanceId: 'main' }),
    'view-1',
  );
};

describe('RecordIndexLoadBaseOnContextStoreEffect', () => {
  it('loads a page once, even when its list is mounted again', () => {
    const store = createStore();
    const renderEffect = () =>
      render(
        <JotaiProvider store={store}>
          <ContextStoreComponentInstanceContext.Provider
            value={{ instanceId: 'main' }}
          >
            <RecordIndexLoadBaseOnContextStoreEffect />
          </ContextStoreComponentInstanceContext.Provider>
        </JotaiProvider>,
      );

    showPageInMainPane({ store, pageId: 'page-1' });

    renderEffect().unmount();
    renderEffect();

    expect(mockLoadRecordIndexStates).toHaveBeenCalledTimes(1);

    act(() => showPageInMainPane({ store, pageId: 'page-2' }));

    expect(mockLoadRecordIndexStates).toHaveBeenCalledTimes(2);
  });
});
