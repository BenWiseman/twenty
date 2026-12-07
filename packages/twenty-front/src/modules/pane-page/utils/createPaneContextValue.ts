import { type useStore } from 'jotai';
import { createPath, resolvePath } from 'react-router-dom';
import { isDefined } from 'twenty-shared/utils';

import { type AppNavigator } from '@/app/contexts/AppNavigatorContext';
import { buildSplitViewPathFromPaneLocations } from '@/app/routing/split-view/utils/buildSplitViewPathFromPaneLocations';
import { parseSplitViewPaneLocationsFromPath } from '@/app/routing/split-view/utils/parseSplitViewPaneLocationsFromPath';
import { panePageHistoryState } from '@/pane-page/states/panePageHistoryState';
import { type PaneContextValue } from '@/pane-page/types/PaneContextValue';
import { type PanePosition } from '@/pane-page/types/PanePosition';
import { getCurrentPanePageHistoryEntry } from '@/pane-page/utils/getCurrentPanePageHistoryEntry';

export const createPaneContextValue = ({
  store,
  panePosition,
  isInSplitView,
  parentAppNavigator,
}: {
  store: ReturnType<typeof useStore>;
  panePosition: PanePosition;
  isInSplitView: boolean;
  parentAppNavigator: AppNavigator;
}): PaneContextValue => {
  const getFirstPaneLocation = () => {
    const currentLocation = getCurrentPanePageHistoryEntry(
      store.get(panePageHistoryState.atom),
    );

    if (!isDefined(currentLocation)) {
      return null;
    }

    return (
      parseSplitViewPaneLocationsFromPath(currentLocation)?.firstPaneLocation ??
      currentLocation
    );
  };

  return {
    panePosition,
    isInSplitView,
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
};
