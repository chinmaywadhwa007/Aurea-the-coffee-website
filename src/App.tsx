import { lazy, type ComponentType } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { RouteErrorPage } from './pages/RouteErrorPage';

function lazyRoute<T extends ComponentType<unknown>>(
  importer: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      return await importer();
    } catch (firstErr) {
      // Brief single retry recovers seamlessly if Vite is mid-reoptimization
      await new Promise((resolve) => window.setTimeout(resolve, 180));
      try {
        return await importer();
      } catch {
        throw firstErr;
      }
    }
  });
}

const BeansPage = lazyRoute(() =>
  import('./pages/BeansPage').then((m) => ({ default: m.BeansPage }))
);
const AtlasPage = lazyRoute(() =>
  import('./pages/AtlasPage').then((m) => ({ default: m.AtlasPage }))
);
const DrinkDetailPage = lazyRoute(() =>
  import('./pages/DrinkDetailPage').then((m) => ({ default: m.DrinkDetailPage }))
);
const PairingsPage = lazyRoute(() =>
  import('./pages/PairingsPage').then((m) => ({ default: m.PairingsPage }))
);
const GuidePage = lazyRoute(() =>
  import('./pages/GuidePage').then((m) => ({ default: m.GuidePage }))
);
const DiscoverPage = lazyRoute(() =>
  import('./pages/DiscoverPage').then((m) => ({ default: m.DiscoverPage }))
);
const JournalPage = lazyRoute(() =>
  import('./pages/JournalPage').then((m) => ({ default: m.JournalPage }))
);
const NotFoundPage = lazyRoute(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'beans', element: <BeansPage /> },
      { path: 'atlas', element: <AtlasPage /> },
      { path: 'atlas/:id', element: <DrinkDetailPage /> },
      { path: 'pairings', element: <PairingsPage /> },
      { path: 'guide', element: <GuidePage /> },
      { path: 'journal', element: <JournalPage /> },
      { path: 'discover', element: <DiscoverPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}

export default App;
