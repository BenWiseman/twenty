import { type PanePosition } from '@/pane-page/types/PanePosition';

export type SplitViewPaneContextValue = {
  panePosition: PanePosition;
  closeSecondPane: () => void;
};
