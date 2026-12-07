import { Navigate, useLocation } from 'react-router-dom';
import { AppPath } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

import { parseSplitViewPaneLocationsFromPath } from '@/app/routing/split-view/utils/parseSplitViewPaneLocationsFromPath';
import { SplitViewPane } from '@/object-record/record-split-view/components/SplitViewPane';
import { SplitViewSecondPaneFocusEffect } from '@/object-record/record-split-view/components/SplitViewSecondPaneFocusEffect';
import { useCanDisplaySplitView } from '@/object-record/record-split-view/hooks/useCanDisplaySplitView';

export const SplitView = () => {
  const paneLocations = parseSplitViewPaneLocationsFromPath(useLocation());
  const canDisplaySplitView = useCanDisplaySplitView();

  if (!isDefined(paneLocations)) {
    return <Navigate to={AppPath.NotFound} replace />;
  }

  const { firstPaneLocation, secondPaneLocation } = paneLocations;

  return (
    <>
      {canDisplaySplitView ? (
        <SplitViewPane
          panePosition="first"
          location={firstPaneLocation}
          hasListPaneWidth={
            firstPaneLocation.type === 'list' &&
            secondPaneLocation.type === 'record'
          }
        />
      ) : (
        <SplitViewSecondPaneFocusEffect />
      )}
      <SplitViewPane panePosition="second" location={secondPaneLocation} />
    </>
  );
};
