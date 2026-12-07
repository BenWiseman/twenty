import { useStore } from 'jotai';
import { type ReactNode, useContext, useMemo } from 'react';
import {
  createPath,
  type Navigator,
  resolvePath,
  type To,
  UNSAFE_NavigationContext,
} from 'react-router-dom';
import { assertIsDefinedOrThrow, isDefined } from 'twenty-shared/utils';

import {
  type AppNavigator,
  AppNavigatorContext,
} from '@/app/contexts/AppNavigatorContext';
import { buildSplitViewPathFromPaneLocations } from '@/app/routing/split-view/utils/buildSplitViewPathFromPaneLocations';
import { getPaneNavigationDestination } from '@/app/routing/split-view/utils/getPaneNavigationDestination';
import { parseSplitViewPaneLocationsFromPath } from '@/app/routing/split-view/utils/parseSplitViewPaneLocationsFromPath';
import { PaneContext } from '@/pane-page/contexts/PaneContext';
import { panePageHistoryState } from '@/pane-page/states/panePageHistoryState';
import { type PaneContextValue } from '@/pane-page/types/PaneContextValue';
import { type PanePosition } from '@/pane-page/types/PanePosition';
import { getCurrentPanePageHistoryEntry } from '@/pane-page/utils/getCurrentPanePageHistoryEntry';

type PaneNavigatorProviderProps = {
  panePosition: PanePosition;
  children: ReactNode;
};

export const PaneNavigatorProvider = ({
  panePosition,
  children,
}: PaneNavigatorProviderProps) => {
  const parentNavigationContext = useContext(UNSAFE_NavigationContext);
  const parentAppNavigator = useContext(AppNavigatorContext);
  const store = useStore();

  assertIsDefinedOrThrow(parentAppNavigator);

  const { navigationContext, pane } = useMemo(() => {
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

    const getFirstPaneLocation = () => {
      const currentLocation = getCurrentLocation();

      return isDefined(currentLocation)
        ? (parseSplitViewPaneLocationsFromPath(currentLocation)
            ?.firstPaneLocation ?? currentLocation)
        : null;
    };

    const pane: PaneContextValue = {
      panePosition,
      openInSecondPane: ({ to, options }) => {
        const firstPaneLocation = getFirstPaneLocation();
        const splitViewPath = isDefined(firstPaneLocation)
          ? buildSplitViewPathFromPaneLocations({
              firstPaneLocation,
              secondPaneLocation: resolvePath(to),
            })
          : null;

        parentAppNavigator.push(splitViewPath ?? to, undefined, options);
      },
      closeSecondPane: () => {
        const firstPaneLocation = getFirstPaneLocation();

        if (isDefined(firstPaneLocation)) {
          parentAppNavigator.push(createPath(firstPaneLocation));
        }
      },
    };

    return {
      navigationContext: { ...parentNavigationContext, navigator },
      pane,
    };
  }, [panePosition, parentAppNavigator, parentNavigationContext, store]);

  return (
    <UNSAFE_NavigationContext.Provider value={navigationContext}>
      <AppNavigatorContext.Provider value={navigationContext.navigator}>
        <PaneContext.Provider value={pane}>{children}</PaneContext.Provider>
      </AppNavigatorContext.Provider>
    </UNSAFE_NavigationContext.Provider>
  );
};
