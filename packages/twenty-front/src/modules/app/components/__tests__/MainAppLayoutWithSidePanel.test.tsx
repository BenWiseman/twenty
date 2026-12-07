import { act, render, screen, waitFor } from '@testing-library/react';
import { createStore, Provider as JotaiProvider } from 'jotai';
import { useContext, useEffect } from 'react';
import {
  createMemoryRouter,
  MemoryRouter,
  type NavigateFunction,
  RouterProvider,
  useNavigate,
  useRoutes,
} from 'react-router-dom';
import { isDefined } from 'twenty-shared/utils';

import { AppNavigatorProvider } from '@/app/components/AppNavigatorProvider';
import { WorkspaceRouteObjectsProvider } from '@/app/routing/components/WorkspaceRouteObjectsProvider';
import { type WorkspaceRouteObject } from '@/app/routing/types/WorkspaceRouteObject';
import { getMainSurfaceRouteObjects } from '@/app/routing/utils/getMainSurfaceRouteObjects';
import { MainAppLayoutWithSidePanel } from '@/app/components/MainAppLayoutWithSidePanel';
import { SplitViewPaneContext } from '@/object-record/record-split-view/contexts/SplitViewPaneContext';
import { type SplitViewPaneContextValue } from '@/object-record/record-split-view/types/SplitViewPaneContextValue';
import { PanePageHistoryEffect } from '@/pane-page/components/PanePageHistoryEffect';

const mockProviderStats = { current: 0, max: 0 };
const mockSeenParams: Record<string, string | undefined>[] = [];

jest.mock('@/context-store/components/RouteContextStoreEffects', () => {
  const { useParams } = jest.requireActual('react-router-dom');

  return {
    RouteContextStoreEffects: () => {
      mockSeenParams.push(useParams());

      useEffect(() => {
        mockProviderStats.current += 1;
        mockProviderStats.max = Math.max(
          mockProviderStats.max,
          mockProviderStats.current,
        );

        return () => {
          mockProviderStats.current -= 1;
        };
      }, []);

      return null;
    },
  };
});

jest.mock('@/side-panel/components/SidePanelForDesktop', () => ({
  SidePanelForDesktop: () => null,
}));

jest.mock('@/command-menu/components/CommandMenuForMobile', () => ({
  CommandMenuForMobile: () => null,
}));

jest.mock('@/log-console/components/LogConsole', () => ({
  LogConsole: () => null,
}));

jest.mock('@/side-panel/routing/components/SidePanelPathUrlSyncEffect', () => ({
  SidePanelPathUrlSyncEffect: () => null,
}));

jest.mock('@/command-menu/hooks/useCommandMenuHotKeys', () => ({
  useCommandMenuHotKeys: () => {},
}));

const paneNavigateRef: {
  first: NavigateFunction | null;
  second: NavigateFunction | null;
} = { first: null, second: null };
const secondPaneRef: { current: SplitViewPaneContextValue | null } = {
  current: null,
};

const PaneProbeEffect = () => {
  const navigate = useNavigate();
  const splitViewPane = useContext(SplitViewPaneContext);

  useEffect(() => {
    if (!isDefined(splitViewPane)) {
      return;
    }

    paneNavigateRef[splitViewPane.panePosition] = navigate;

    if (splitViewPane.panePosition === 'second') {
      secondPaneRef.current = splitViewPane;
    }
  }, [navigate, splitViewPane]);

  return null;
};

const routeObjects: WorkspaceRouteObject[] = [
  {
    path: '/objects/:objectNamePlural',
    element: (
      <div>
        record index page
        <PaneProbeEffect />
      </div>
    ),
    handle: { workspaceSurfaces: ['main'] },
  },
  {
    path: '/object/:objectNameSingular/:objectRecordId',
    element: (
      <div>
        record show page
        <PaneProbeEffect />
      </div>
    ),
    handle: { workspaceSurfaces: ['main'] },
  },
  {
    path: '/settings/*',
    element: <div>settings page</div>,
    handle: { workspaceSurfaces: ['main'] },
  },
];

const navigateRef: { current: NavigateFunction | null } = { current: null };

const NavigateProbeEffect = () => {
  navigateRef.current = useNavigate();

  return null;
};

const MainSurfaceRoutes = () =>
  useRoutes([
    {
      element: <MainAppLayoutWithSidePanel />,
      children: getMainSurfaceRouteObjects(routeObjects),
    },
  ]);

const renderMainSurfaceInDataRouter = (initialEntry: string) => {
  const router = createMemoryRouter(
    [
      {
        element: <WorkspaceRouteObjectsProvider routeObjects={routeObjects} />,
        children: [
          {
            element: <MainAppLayoutWithSidePanel />,
            children: getMainSurfaceRouteObjects(routeObjects),
          },
        ],
      },
    ],
    { initialEntries: [initialEntry] },
  );

  render(
    <JotaiProvider store={createStore()}>
      <AppNavigatorProvider router={router}>
        <PanePageHistoryEffect router={router} />
        <RouterProvider useTransitions={false} router={router} />
      </AppNavigatorProvider>
    </JotaiProvider>,
  );

  return router;
};

class ClientSideRequestStub {
  method = 'GET';
  signal: AbortSignal;

  constructor(
    public url: string,
    { signal }: { signal: AbortSignal },
  ) {
    this.signal = signal;
  }
}

describe('MainAppLayoutWithSidePanel', () => {
  beforeAll(() => {
    // jsdom has no Request, which the data router builds on every navigation
    Object.defineProperty(globalThis, 'Request', {
      value: ClientSideRequestStub,
      configurable: true,
    });
  });

  it('hosts one set of route context store effects that reads the matched leaf params', async () => {
    render(
      <MemoryRouter initialEntries={['/objects/companies']}>
        <NavigateProbeEffect />
        <MainSurfaceRoutes />
      </MemoryRouter>,
    );

    expect(await screen.findByText('record index page')).toBeInTheDocument();
    // react-router shares one params object across a matched branch, so the provider above the routes reads leaf params
    expect(mockSeenParams.at(-1)?.objectNamePlural).toBe('companies');

    act(() => {
      navigateRef.current?.('/settings/profile');
    });

    await waitFor(() => {
      expect(screen.getByText('settings page')).toBeInTheDocument();
    });

    expect(mockSeenParams.at(-1)?.objectNamePlural).toBeUndefined();
    expect(mockProviderStats.max).toBe(1);
  });

  it('renders each split view pane from its own location, with its own route context store effects', async () => {
    mockSeenParams.length = 0;

    renderMainSurfaceInDataRouter('/objects/companies/split/object/company/1');

    expect(await screen.findByText('record index page')).toBeInTheDocument();
    expect(screen.getByText('record show page')).toBeInTheDocument();
    expect(mockSeenParams).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ objectNamePlural: 'companies' }),
        expect.objectContaining({
          objectNameSingular: 'company',
          objectRecordId: '1',
        }),
      ]),
    );
    expect(mockProviderStats.current).toBe(2);
  });

  it('sends a split view URL whose second pane is not a list or a record to the not found page', async () => {
    const router = renderMainSurfaceInDataRouter(
      '/objects/companies/split/settings/profile',
    );

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/not-found');
    });
  });

  it('applies the pane rules to navigations made inside a pane, and closes the second pane', async () => {
    const router = renderMainSurfaceInDataRouter(
      '/objects/companies/split/object/company/1',
    );

    await screen.findByText('record show page');

    act(() => {
      paneNavigateRef.first?.('/object/company/2');
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe(
        '/objects/companies/split/object/company/2',
      );
    });

    act(() => {
      paneNavigateRef.second?.('/object/company/3');
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe(
        '/object/company/2/split/object/company/3',
      );
    });

    act(() => {
      secondPaneRef.current?.closeSecondPane();
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/object/company/2');
    });
    expect(screen.queryByText('record index page')).not.toBeInTheDocument();
  });
});
