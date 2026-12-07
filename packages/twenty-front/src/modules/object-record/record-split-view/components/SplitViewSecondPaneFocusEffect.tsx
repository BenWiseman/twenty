import { useStore } from 'jotai';
import { useEffect } from 'react';

import { setFocusedPanePosition } from '@/pane-page/utils/setFocusedPanePosition';

export const SplitViewSecondPaneFocusEffect = () => {
  const store = useStore();

  useEffect(() => {
    setFocusedPanePosition({ store, panePosition: 'second' });
  }, [store]);

  return null;
};
