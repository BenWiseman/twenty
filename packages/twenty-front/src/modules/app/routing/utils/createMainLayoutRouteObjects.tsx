import { isDefined } from 'twenty-shared/utils';

import { type WorkspaceRouteObject } from '@/app/routing/types/WorkspaceRouteObject';
import { getWorkspaceRouteObjectsForSurface } from '@/app/routing/utils/getWorkspaceRouteObjectsForSurface';
import { RouteContextStoreEffectsOutlet } from '@/context-store/components/RouteContextStoreEffectsOutlet';
import { Panes } from '@/pane-page/components/Panes';
import { PANE_ROUTE_PATHS } from '@/pane-page/constants/PaneRoutePaths';

export const createMainLayoutRouteObjects = (
  workspaceRouteObjects: WorkspaceRouteObject[],
): WorkspaceRouteObject[] => {
  const mainSurfaceRouteObjects = getWorkspaceRouteObjectsForSurface({
    routeObjects: workspaceRouteObjects,
    surface: 'main',
  });

  return [
    {
      element: <RouteContextStoreEffectsOutlet />,
      children: mainSurfaceRouteObjects.filter(
        ({ path }) => !isDefined(path) || !PANE_ROUTE_PATHS.includes(path),
      ),
    },
    {
      // The paths sit on children so the element stays at the root path, where each pane can match its own full location
      element: <Panes />,
      children: PANE_ROUTE_PATHS.map((path) => ({ path, element: null })),
    },
  ];
};
