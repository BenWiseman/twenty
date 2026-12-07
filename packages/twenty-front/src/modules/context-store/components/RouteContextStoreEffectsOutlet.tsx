import { Outlet } from 'react-router-dom';

import { RouteContextStoreEffects } from '@/context-store/components/RouteContextStoreEffects';

export const RouteContextStoreEffectsOutlet = () => (
  <>
    <RouteContextStoreEffects />
    <Outlet />
  </>
);
