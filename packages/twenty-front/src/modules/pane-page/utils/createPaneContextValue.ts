import { type useStore } from 'jotai';
import { createPath, resolvePath } from 'react-router-dom';
import { isDefined } from 'twenty-shared/utils';

import { type AppNavigator } from '@/app/contexts/AppNavigatorContext';
import { buildSplitViewPathFromPaneLocations } from '@/app/routing/split-view/utils/buildSplitViewPathFromPaneLocations';
import { getFirstPaneLocation } from '@/app/routing/split-view/utils/getFirstPaneLocation';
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
  const getCurrentLocation = () =>
    getCurrentPanePageHistoryEntry(store.get(panePageHistoryState.atom));

  return {
    panePosition,
    isInSplitView,
    openInSecondPane: ({ to, options }) => {
      const currentLocation = getCurrentLocation();
      const splitViewPath = isDefined(currentLocation)
        ? buildSplitViewPathFromPaneLocations({
            firstPaneLocation: getFirstPaneLocation(currentLocation),
            secondPaneLocation: resolvePath(to),
          })
        : null;

      parentAppNavigator.push(splitViewPath ?? to, undefined, options);
    },
    closeSecondPane: () => {
      const currentLocation = getCurrentLocation();

      if (isDefined(currentLocation)) {
        parentAppNavigator.push(
          createPath(getFirstPaneLocation(currentLocation)),
        );
      }
    },
  };
};
