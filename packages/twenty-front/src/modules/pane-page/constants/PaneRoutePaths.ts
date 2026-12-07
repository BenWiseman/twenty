import { AppPath } from 'twenty-shared/types';

import { SPLIT_VIEW_ROUTE_PATHS } from '@/app/routing/split-view/constants/SplitViewRoutePaths';

export const PANE_ROUTE_PATHS: string[] = [
  AppPath.RecordIndexPage,
  AppPath.RecordShowPage,
  SPLIT_VIEW_ROUTE_PATHS.list,
  SPLIT_VIEW_ROUTE_PATHS.record,
];
