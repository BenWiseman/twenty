import { Outlet } from 'react-router-dom';

import { SPLIT_VIEW_ROUTE_PATHS } from '@/app/routing/split-view/constants/SplitViewRoutePaths';
import { type WorkspaceRouteObject } from '@/app/routing/types/WorkspaceRouteObject';
import { getWorkspaceRouteObjectsForSurface } from '@/app/routing/utils/getWorkspaceRouteObjectsForSurface';
import { RouteContextStoreEffects } from '@/context-store/components/RouteContextStoreEffects';
import { SplitView } from '@/object-record/record-split-view/components/SplitView';

export const getMainSurfaceRouteObjects = (
  workspaceRouteObjects: WorkspaceRouteObject[],
): WorkspaceRouteObject[] => [
  {
    element: (
      <>
        <RouteContextStoreEffects />
        <Outlet />
      </>
    ),
    children: getWorkspaceRouteObjectsForSurface({
      routeObjects: workspaceRouteObjects,
      surface: 'main',
    }),
  },
  {
    // The paths sit on children so the element stays at the root path, where each pane can match its own full location
    element: <SplitView />,
    children: [
      { path: SPLIT_VIEW_ROUTE_PATHS.list },
      { path: SPLIT_VIEW_ROUTE_PATHS.record },
    ],
  },
];
