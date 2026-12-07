import { isDefined } from 'twenty-shared/utils';

import { type WorkspaceRouteObject } from '@/app/routing/types/WorkspaceRouteObject';
import { getRouteObjectWithRouteContextStoreEffects } from '@/app/routing/utils/getRouteObjectWithRouteContextStoreEffects';
import { getWorkspaceRouteObjectsForSurface } from '@/app/routing/utils/getWorkspaceRouteObjectsForSurface';
import { Panes } from '@/pane-page/components/Panes';
import { PANE_ROUTE_PATHS } from '@/pane-page/constants/PaneRoutePaths';

export const getMainSurfaceRouteObjects = (
  workspaceRouteObjects: WorkspaceRouteObject[],
): WorkspaceRouteObject[] => [
  getRouteObjectWithRouteContextStoreEffects(
    getWorkspaceRouteObjectsForSurface({
      routeObjects: workspaceRouteObjects,
      surface: 'main',
    }).filter(
      ({ path }) => !isDefined(path) || !PANE_ROUTE_PATHS.includes(path),
    ),
  ),
  {
    // The paths sit on children so the element stays at the root path, where each pane can match its own full location
    element: <Panes />,
    children: PANE_ROUTE_PATHS.map((path) => ({ path, element: null })),
  },
];
