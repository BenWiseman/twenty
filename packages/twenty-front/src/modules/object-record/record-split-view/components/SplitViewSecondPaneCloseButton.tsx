import { useLingui } from '@lingui/react/macro';
import { useContext } from 'react';
import { IconButton } from 'twenty-ui/components/input';
import { IconX } from 'twenty-ui/icon';

import { SplitViewPaneContext } from '@/object-record/record-split-view/contexts/SplitViewPaneContext';

export const SplitViewSecondPaneCloseButton = () => {
  const { t } = useLingui();
  const splitViewPane = useContext(SplitViewPaneContext);

  if (splitViewPane?.panePosition !== 'second') {
    return null;
  }

  const closeSplitViewLabel = t`Close split view`;

  return (
    <IconButton
      tooltip={closeSplitViewLabel}
      size="sm"
      variant="outline"
      onClick={splitViewPane.closeSecondPane}
      aria-label={closeSplitViewLabel}
    >
      <IconX />
    </IconButton>
  );
};
