import { type useStore } from 'jotai';
import { type RouterState } from 'react-router-dom';
import { isDefined } from 'twenty-shared/utils';

import { getSplitViewPanePageRouteParams } from '@/app/routing/split-view/utils/getSplitViewPanePageRouteParams';
import { parseSplitViewPaneLocationsFromPath } from '@/app/routing/split-view/utils/parseSplitViewPaneLocationsFromPath';
import { setRouteContextStoreValues } from '@/context-store/utils/setRouteContextStoreValues';
import { focusedPanePositionState } from '@/pane-page/states/focusedPanePositionState';
import { panePageHistoryState } from '@/pane-page/states/panePageHistoryState';
import { pendingPanePageNavigationState } from '@/pane-page/states/pendingPanePageNavigationState';
import { getCurrentPanePageHistoryEntry } from '@/pane-page/utils/getCurrentPanePageHistoryEntry';
import { getPanePageHistoryAfterLocationChange } from '@/pane-page/utils/getPanePageHistoryAfterLocationChange';
import { getPanePageIdsForLocation } from '@/pane-page/utils/getPanePageIdsForLocation';
import { setContextStoreEntryIdsFromPanePageIds } from '@/pane-page/utils/setContextStoreEntryIdsFromPanePageIds';

export const syncPanePageHistoryWithRouterState = ({
  store,
  routerState: { location, historyAction, matches },
}: {
  store: ReturnType<typeof useStore>;
  routerState: Pick<RouterState, 'location' | 'historyAction' | 'matches'>;
}) => {
  const panePageHistory = store.get(panePageHistoryState.atom);
  const currentPanePageHistoryEntry =
    getCurrentPanePageHistoryEntry(panePageHistory);

  if (currentPanePageHistoryEntry?.locationKey === location.key) {
    return;
  }

  const pendingPanePageNavigation = store.get(
    pendingPanePageNavigationState.atom,
  );

  store.set(pendingPanePageNavigationState.atom, null);

  const panePageIds = getPanePageIdsForLocation({
    pendingPanePageNavigation,
    currentPanePageHistoryEntry,
    pathname: location.pathname,
  });

  const nextPanePageHistory = getPanePageHistoryAfterLocationChange({
    panePageHistory,
    historyAction,
    panePageHistoryEntry: {
      locationKey: location.key,
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,
      panePageIds,
    },
  });

  const nextPanePageHistoryEntry =
    getCurrentPanePageHistoryEntry(nextPanePageHistory);

  store.set(panePageHistoryState.atom, nextPanePageHistory);

  if (!isDefined(nextPanePageHistoryEntry)) {
    return;
  }

  const { panePageIds: nextPanePageIds } = nextPanePageHistoryEntry;
  const splitViewPaneLocations = parseSplitViewPaneLocationsFromPath(location);

  if (isDefined(splitViewPaneLocations) && isDefined(nextPanePageIds.second)) {
    const { firstPaneLocation, secondPaneLocation } = splitViewPaneLocations;

    setRouteContextStoreValues({
      store,
      contextStoreInstanceId: nextPanePageIds.first,
      location: firstPaneLocation,
      routeParams: getSplitViewPanePageRouteParams(firstPaneLocation),
    });
    setRouteContextStoreValues({
      store,
      contextStoreInstanceId: nextPanePageIds.second,
      location: secondPaneLocation,
      routeParams: getSplitViewPanePageRouteParams(secondPaneLocation),
    });
  } else {
    setRouteContextStoreValues({
      store,
      contextStoreInstanceId: nextPanePageIds.first,
      location,
      routeParams: matches.at(-1)?.params,
    });
    store.set(focusedPanePositionState.atom, 'first');
  }

  setContextStoreEntryIdsFromPanePageIds({
    store,
    panePageIds: nextPanePageIds,
  });
};
