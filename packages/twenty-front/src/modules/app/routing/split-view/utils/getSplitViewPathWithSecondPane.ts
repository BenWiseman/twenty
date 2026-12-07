import { type Path, resolvePath, type To } from 'react-router-dom';

import { buildSplitViewPathFromPaneLocations } from '@/app/routing/split-view/utils/buildSplitViewPathFromPaneLocations';
import { getFirstPaneLocation } from '@/app/routing/split-view/utils/getFirstPaneLocation';

export const getSplitViewPathWithSecondPane = ({
  currentLocation,
  secondPaneTo,
}: {
  currentLocation: Path;
  secondPaneTo: To;
}) =>
  buildSplitViewPathFromPaneLocations({
    firstPaneLocation: getFirstPaneLocation(currentLocation),
    secondPaneLocation: resolvePath(secondPaneTo),
  });
