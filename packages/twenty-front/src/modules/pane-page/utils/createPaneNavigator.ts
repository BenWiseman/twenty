import { type useStore } from 'jotai';
import { type Navigator, type To } from 'react-router-dom';
import { isDefined } from 'twenty-shared/utils';

import { type AppNavigator } from '@/app/contexts/AppNavigatorContext';
import { getPaneNavigationDestination } from '@/app/routing/split-view/utils/getPaneNavigationDestination';
import { panePageHistoryState } from '@/pane-page/states/panePageHistoryState';
import { type PanePosition } from '@/pane-page/types/PanePosition';
import { getCurrentPanePageHistoryEntry } from '@/pane-page/utils/getCurrentPanePageHistoryEntry';

export const createPaneNavigator = ({
  store,
  panePosition,
  parentNavigator,
  parentAppNavigator,
}: {
  store: ReturnType<typeof useStore>;
  panePosition: PanePosition;
  parentNavigator: Navigator;
  parentAppNavigator: AppNavigator;
}): Navigator & AppNavigator => {
  const getDestination = (to: To) => {
    const currentLocation = getCurrentPanePageHistoryEntry(
      store.get(panePageHistoryState.atom),
    );

    return isDefined(currentLocation)
      ? getPaneNavigationDestination({
          currentLocation,
          to,
          sourcePanePosition: panePosition,
        })
      : to;
  };

  return {
    ...parentNavigator,
    push: (to, state, options) =>
      parentAppNavigator.push(getDestination(to), state, options),
    replace: (to, state, options) =>
      parentAppNavigator.replace(getDestination(to), state, options),
  };
};
