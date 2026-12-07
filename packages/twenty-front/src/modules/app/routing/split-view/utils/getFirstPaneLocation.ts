import { type Path } from 'react-router-dom';

import { parseSplitViewPaneLocationsFromPath } from '@/app/routing/split-view/utils/parseSplitViewPaneLocationsFromPath';

export const getFirstPaneLocation = (currentLocation: Path): Path =>
  parseSplitViewPaneLocationsFromPath(currentLocation)?.firstPaneLocation ??
  currentLocation;
