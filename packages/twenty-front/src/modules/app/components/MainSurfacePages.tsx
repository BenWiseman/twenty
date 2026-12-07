import { Outlet, useLocation } from 'react-router-dom';
import { isDefined } from 'twenty-shared/utils';

import { parseSplitViewPaneLocationsFromPath } from '@/app/routing/split-view/utils/parseSplitViewPaneLocationsFromPath';
import { RouteContextStoreEffects } from '@/context-store/components/RouteContextStoreEffects';
import { SplitView } from '@/object-record/record-split-view/components/SplitView';

export const MainSurfacePages = () => {
  const splitViewPaneLocations =
    parseSplitViewPaneLocationsFromPath(useLocation());

  if (isDefined(splitViewPaneLocations)) {
    return <SplitView paneLocations={splitViewPaneLocations} />;
  }

  return (
    <>
      <RouteContextStoreEffects />
      <Outlet />
    </>
  );
};
