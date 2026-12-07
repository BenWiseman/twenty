import { type To } from 'react-router-dom';

import { type AppNavigatorOptions } from '@/app/types/AppNavigatorOptions';
import { type PanePosition } from '@/pane-page/types/PanePosition';

export type PaneContextValue = {
  panePosition: PanePosition;
  isInSplitView: boolean;
  openInSecondPane: (destination: {
    to: To;
    options?: AppNavigatorOptions;
  }) => void;
  closeSecondPane: () => void;
};
