import { type Params } from 'react-router-dom';

import { type SplitViewPanePage } from '@/app/routing/split-view/types/SplitViewPanePage';

export const getSplitViewPanePageRouteParams = (
  splitViewPanePage: SplitViewPanePage,
): Params =>
  splitViewPanePage.type === 'list'
    ? { objectNamePlural: splitViewPanePage.objectNamePlural }
    : {
        objectNameSingular: splitViewPanePage.objectNameSingular,
        objectRecordId: splitViewPanePage.objectRecordId,
      };
