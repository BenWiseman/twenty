import {
  type WorkspaceRouteObject,
  type WorkspaceSurfaceType,
} from '@/app/routing/types/WorkspaceRouteObject';
import { RouteContextStoreEffects } from '@/context-store/components/RouteContextStoreEffects';

const getWorkspaceRouteObjects = (
  routeObjects: WorkspaceRouteObject[],
  surface: WorkspaceSurfaceType,
  shouldMountRouteContextStoreEffects: boolean,
): WorkspaceRouteObject[] =>
  routeObjects.flatMap((routeObject) => {
    const isStructuralRoute = routeObject.children !== undefined;
    const isAvailableOnSurface =
      routeObject.handle?.workspaceSurfaces.includes(surface) ??
      (isStructuralRoute || surface === 'main');

    if (!isAvailableOnSurface) {
      return [];
    }

    const children = isStructuralRoute
      ? getWorkspaceRouteObjects(routeObject.children ?? [], surface, false)
      : undefined;

    if (isStructuralRoute && children?.length === 0) {
      return [];
    }

    return [
      {
        ...routeObject,
        element: shouldMountRouteContextStoreEffects ? (
          <>
            <RouteContextStoreEffects />
            {routeObject.element}
          </>
        ) : (
          routeObject.element
        ),
        children,
      },
    ];
  });

// Routes rendered from their own location (side panel, split view panes) host their route context store effects inside the routed tree
export const getWorkspaceRouteObjectsForSurface = ({
  routeObjects,
  surface,
  hasOwnLocation = surface === 'side-panel',
}: {
  routeObjects: WorkspaceRouteObject[];
  surface: WorkspaceSurfaceType;
  hasOwnLocation?: boolean;
}) => getWorkspaceRouteObjects(routeObjects, surface, hasOwnLocation);
