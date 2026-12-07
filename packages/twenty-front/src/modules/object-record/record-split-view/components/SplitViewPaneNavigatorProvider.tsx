import { useStore } from 'jotai';
import { type ReactNode, useContext, useMemo } from 'react';
import {
  createPath,
  type Navigator,
  type To,
  UNSAFE_NavigationContext,
} from 'react-router-dom';
import { assertIsDefinedOrThrow, isDefined } from 'twenty-shared/utils';

import {
  type AppNavigator,
  AppNavigatorContext,
} from '@/app/contexts/AppNavigatorContext';
import { getPaneNavigationDestination } from '@/app/routing/split-view/utils/getPaneNavigationDestination';
import { parseSplitViewPaneLocationsFromPath } from '@/app/routing/split-view/utils/parseSplitViewPaneLocationsFromPath';
import { SplitViewPaneContext } from '@/object-record/record-split-view/contexts/SplitViewPaneContext';
import { panePageHistoryState } from '@/pane-page/states/panePageHistoryState';
import { type PanePosition } from '@/pane-page/types/PanePosition';
import { getCurrentPanePageHistoryEntry } from '@/pane-page/utils/getCurrentPanePageHistoryEntry';

type SplitViewPaneNavigatorProviderProps = {
  panePosition: PanePosition;
  children: ReactNode;
};

export const SplitViewPaneNavigatorProvider = ({
  panePosition,
  children,
}: SplitViewPaneNavigatorProviderProps) => {
  const parentNavigationContext = useContext(UNSAFE_NavigationContext);
  const parentAppNavigator = useContext(AppNavigatorContext);
  const store = useStore();

  assertIsDefinedOrThrow(parentAppNavigator);

  const { navigationContext, splitViewPane } = useMemo(() => {
    const getCurrentLocation = () =>
      getCurrentPanePageHistoryEntry(store.get(panePageHistoryState.atom));

    const getDestination = (to: To) => {
      const currentLocation = getCurrentLocation();

      return isDefined(currentLocation)
        ? getPaneNavigationDestination({
            currentLocation,
            to,
            sourcePanePosition: panePosition,
          })
        : to;
    };

    const navigator: Navigator & AppNavigator = {
      ...parentNavigationContext.navigator,
      push: (to, state, options) =>
        parentAppNavigator.push(getDestination(to), state, options),
      replace: (to, state, options) =>
        parentAppNavigator.replace(getDestination(to), state, options),
    };

    const closeSecondPane = () => {
      const currentLocation = getCurrentLocation();
      const paneLocations = isDefined(currentLocation)
        ? parseSplitViewPaneLocationsFromPath(currentLocation)
        : null;

      if (isDefined(paneLocations)) {
        parentAppNavigator.push(createPath(paneLocations.firstPaneLocation));
      }
    };

    return {
      navigationContext: { ...parentNavigationContext, navigator },
      splitViewPane: { panePosition, closeSecondPane },
    };
  }, [panePosition, parentAppNavigator, parentNavigationContext, store]);

  return (
    <UNSAFE_NavigationContext.Provider value={navigationContext}>
      <AppNavigatorContext.Provider value={navigationContext.navigator}>
        <SplitViewPaneContext.Provider value={splitViewPane}>
          {children}
        </SplitViewPaneContext.Provider>
      </AppNavigatorContext.Provider>
    </UNSAFE_NavigationContext.Provider>
  );
};
