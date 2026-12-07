import { Outlet } from 'react-router-dom';

import { type WorkspaceRouteObject } from '@/app/routing/types/WorkspaceRouteObject';
import { RouteContextStoreEffects } from '@/context-store/components/RouteContextStoreEffects';

export const getRouteObjectWithRouteContextStoreEffects = (
  children: WorkspaceRouteObject[],
): WorkspaceRouteObject => ({
  element: (
    <>
      <RouteContextStoreEffects />
      <Outlet />
    </>
  ),
  children,
});
