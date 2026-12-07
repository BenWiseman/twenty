import {
  type WorkspaceRouteObject,
  type WorkspaceSurfaceType,
} from '@/app/routing/types/WorkspaceRouteObject';

export const getWorkspaceRouteObjectsForSurface = ({
  routeObjects,
  surface,
}: {
  routeObjects: WorkspaceRouteObject[];
  surface: WorkspaceSurfaceType;
}): WorkspaceRouteObject[] =>
  routeObjects.flatMap((routeObject) => {
    const isStructuralRoute = routeObject.children !== undefined;
    const isAvailableOnSurface =
      routeObject.handle?.workspaceSurfaces.includes(surface) ??
      (isStructuralRoute || surface === 'main');

    if (!isAvailableOnSurface) {
      return [];
    }

    const children = isStructuralRoute
      ? getWorkspaceRouteObjectsForSurface({
          routeObjects: routeObject.children ?? [],
          surface,
        })
      : undefined;

    if (isStructuralRoute && children?.length === 0) {
      return [];
    }

    return [{ ...routeObject, children }];
  });
