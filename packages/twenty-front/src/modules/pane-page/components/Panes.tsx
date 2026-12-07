import { createPath, Navigate, useLocation, useParams } from 'react-router-dom';
import { AppPath } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

import { parseSplitViewPaneLocationsFromPath } from '@/app/routing/split-view/utils/parseSplitViewPaneLocationsFromPath';
import { Pane } from '@/pane-page/components/Pane';
import { useCanDisplaySplitView } from '@/pane-page/hooks/useCanDisplaySplitView';

export const Panes = () => {
  const location = useLocation();
  const { '*': secondPanePathname } = useParams();
  const canDisplaySplitView = useCanDisplaySplitView();

  const paneLocations = parseSplitViewPaneLocationsFromPath(location);

  if (isDefined(secondPanePathname) && !isDefined(paneLocations)) {
    return <Navigate to={AppPath.NotFound} replace />;
  }

  if (isDefined(paneLocations) && !canDisplaySplitView) {
    return (
      <Navigate to={createPath(paneLocations.secondPaneLocation)} replace />
    );
  }

  return (
    <>
      <Pane
        panePosition="first"
        location={paneLocations?.firstPaneLocation ?? location}
        isInSplitView={isDefined(paneLocations)}
        hasListPaneWidth={
          paneLocations?.firstPaneLocation.type === 'list' &&
          paneLocations.secondPaneLocation.type === 'record'
        }
      />
      {isDefined(paneLocations) && (
        <Pane
          panePosition="second"
          location={paneLocations.secondPaneLocation}
          isInSplitView
        />
      )}
    </>
  );
};
