import { useContextStoreObjectMetadataItemOrThrow } from '@/context-store/hooks/useContextStoreObjectMetadataItemOrThrow';
import { contextStoreCurrentViewIdComponentState } from '@/context-store/states/contextStoreCurrentViewIdComponentState';
import { contextStoreLoadedRecordIndexViewKeyComponentState } from '@/context-store/states/contextStoreLoadedRecordIndexViewKeyComponentState';
import { useLoadRecordIndexStates } from '@/object-record/record-index/hooks/useLoadRecordIndexStates';
import { useAtomComponentState } from '@/ui/utilities/state/jotai/hooks/useAtomComponentState';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { useAtomFamilySelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomFamilySelectorValue';
import { viewFromViewIdFamilySelector } from '@/views/states/selectors/viewFromViewIdFamilySelector';
import { useEffect } from 'react';
import { isDefined, isNonEmptyArray } from 'twenty-shared/utils';

export const RecordIndexLoadBaseOnContextStoreEffect = () => {
  const { loadRecordIndexStates } = useLoadRecordIndexStates();
  const contextStoreCurrentViewId = useAtomComponentStateValue(
    contextStoreCurrentViewIdComponentState,
  );

  // Kept per page so a list that is mounted again for the same page keeps its unsaved filters and sorts
  const [
    contextStoreLoadedRecordIndexViewKey,
    setContextStoreLoadedRecordIndexViewKey,
  ] = useAtomComponentState(contextStoreLoadedRecordIndexViewKeyComponentState);

  const view = useAtomFamilySelectorValue(viewFromViewIdFamilySelector, {
    viewId: contextStoreCurrentViewId ?? '',
  });

  const viewGroupsSignature = (view?.viewGroups ?? [])
    .map((viewGroup) => viewGroup.id)
    .sort()
    .join(',');

  const hasViewFields = isNonEmptyArray(view?.viewFields);

  const currentViewLoadKey = isDefined(contextStoreCurrentViewId)
    ? `${contextStoreCurrentViewId}-${viewGroupsSignature}-${hasViewFields}`
    : undefined;

  const { objectMetadataItem } = useContextStoreObjectMetadataItemOrThrow();

  useEffect(() => {
    if (
      isDefined(currentViewLoadKey) &&
      contextStoreLoadedRecordIndexViewKey === currentViewLoadKey
    ) {
      return;
    }

    if (!isDefined(objectMetadataItem)) {
      return;
    }

    if (isDefined(view)) {
      loadRecordIndexStates(view, objectMetadataItem);
      setContextStoreLoadedRecordIndexViewKey(currentViewLoadKey);
    }
  }, [
    currentViewLoadKey,
    loadRecordIndexStates,
    contextStoreLoadedRecordIndexViewKey,
    objectMetadataItem,
    setContextStoreLoadedRecordIndexViewKey,
    view,
  ]);

  return <></>;
};
