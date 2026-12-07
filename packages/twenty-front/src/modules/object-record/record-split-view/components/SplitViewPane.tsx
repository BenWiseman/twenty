import { styled } from '@linaria/react';
import { useStore } from 'jotai';
import { type Path } from 'react-router-dom';

import { WorkspaceRoutes } from '@/app/routing/components/WorkspaceRoutes';
import { ContextStoreComponentInstanceContext } from '@/context-store/states/contexts/ContextStoreComponentInstanceContext';
import { SplitViewPaneNavigatorProvider } from '@/object-record/record-split-view/components/SplitViewPaneNavigatorProvider';
import { SPLIT_VIEW_LIST_PANE_WIDTH } from '@/object-record/record-split-view/constants/SplitViewListPaneWidth';
import { type PanePosition } from '@/pane-page/types/PanePosition';
import { setFocusedPanePosition } from '@/pane-page/utils/setFocusedPanePosition';
import { WorkspaceRouteUnavailable } from '@/ui/layout/page/components/WorkspaceRouteUnavailable';

const StyledPane = styled.div`
  display: flex;
  flex: 1 1 0;
  min-height: 0;
  min-width: 0;

  &[data-has-list-pane-width='true'] {
    flex: 0 0 ${SPLIT_VIEW_LIST_PANE_WIDTH}px;
  }
`;

const CONTEXT_STORE_INSTANCE_BY_PANE_POSITION = {
  first: { instanceId: 'first' },
  second: { instanceId: 'second' },
} satisfies Record<PanePosition, { instanceId: PanePosition }>;

type SplitViewPaneProps = {
  panePosition: PanePosition;
  location: Path;
  hasListPaneWidth?: boolean;
};

export const SplitViewPane = ({
  panePosition,
  location,
  hasListPaneWidth = false,
}: SplitViewPaneProps) => {
  const store = useStore();

  const focusPane = () => setFocusedPanePosition({ store, panePosition });

  return (
    <StyledPane
      data-has-list-pane-width={hasListPaneWidth}
      onPointerDownCapture={focusPane}
      onFocusCapture={focusPane}
    >
      <ContextStoreComponentInstanceContext.Provider
        value={CONTEXT_STORE_INSTANCE_BY_PANE_POSITION[panePosition]}
      >
        <SplitViewPaneNavigatorProvider panePosition={panePosition}>
          <WorkspaceRoutes
            location={location}
            fallback={<WorkspaceRouteUnavailable />}
          />
        </SplitViewPaneNavigatorProvider>
      </ContextStoreComponentInstanceContext.Provider>
    </StyledPane>
  );
};
