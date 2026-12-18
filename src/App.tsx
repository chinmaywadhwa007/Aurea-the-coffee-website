import { lazy } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { RouteErrorPage } from './pages/RouteErrorPage';

const BeansPage = lazy(() =>
  import('./pages/BeansPage').then((m) => ({ default: m.BeansPage }))
);
const AtlasPage = lazy(() =>
  import('./pages/AtlasPage').then((m) => ({ default: m.AtlasPage }))
);
const DrinkDetailPage = lazy(() =>
  import('./pages/DrinkDetailPage').then((m) => ({ default: m.DrinkDetailPage }))
);
const PairingsPage = lazy(() =>
  import('./pages/PairingsPage').then((m) => ({ default: m.PairingsPage }))
);
const GuidePage = lazy(() =>
  import('./pages/GuidePage').then((m) => ({ default: m.GuidePage }))
);
const DiscoverPage = lazy(() =>
  import('./pages/DiscoverPage').then((m) => ({ default: m.DiscoverPage }))
);
const NotFoundPage = lazy(() =>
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
      { path: 'discover', element: <DiscoverPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}

export default App;
