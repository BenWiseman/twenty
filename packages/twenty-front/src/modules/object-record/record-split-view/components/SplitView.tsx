import { type SplitViewPaneLocations } from '@/app/routing/split-view/types/SplitViewPaneLocations';
import { SplitViewPane } from '@/object-record/record-split-view/components/SplitViewPane';
import { SplitViewSecondPaneFocusEffect } from '@/object-record/record-split-view/components/SplitViewSecondPaneFocusEffect';
import { useCanDisplaySplitView } from '@/object-record/record-split-view/hooks/useCanDisplaySplitView';

type SplitViewProps = {
  paneLocations: SplitViewPaneLocations;
};

export const SplitView = ({
  paneLocations: { firstPaneLocation, secondPaneLocation },
}: SplitViewProps) => {
  const canDisplaySplitView = useCanDisplaySplitView();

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
