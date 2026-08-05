import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/layout/Layout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { LoadingSkeleton } from './components/ui/LoadingSkeleton';
import { ThemeProvider } from './context/ThemeContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { AuthProvider } from './context/AuthContext';

// Route Code-Splitting with React.lazy
const Dashboard = lazy(() =>
  import('./pages/Dashboard').then((module) => ({ default: module.Dashboard }))
);
const CompanyAnalysis = lazy(() =>
  import('./pages/CompanyAnalysis').then((module) => ({ default: module.CompanyAnalysis }))
);
const Portfolio = lazy(() =>
  import('./pages/Portfolio').then((module) => ({ default: module.Portfolio }))
);
const Watchlist = lazy(() =>
  import('./pages/Watchlist').then((module) => ({ default: module.Watchlist }))
);
const Settings = lazy(() =>
  import('./pages/Settings').then((module) => ({ default: module.Settings }))
);
const Login = lazy(() =>
  import('./pages/Login').then((module) => ({ default: module.Login }))
);
const Register = lazy(() =>
  import('./pages/Register').then((module) => ({ default: module.Register }))
);

// Optimized QueryClient cache configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 Minutes
      gcTime: 10 * 60 * 1000, // 10 Minutes
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Full page skeleton fallback for route Suspense transitions
const PageSkeleton: React.FC = () => (
  <div className="space-y-6 animate-pulse">
    <div className="h-8 w-64 bg-[#171717] rounded-md" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <LoadingSkeleton className="h-28" />
      <LoadingSkeleton className="h-28" />
      <LoadingSkeleton className="h-28" />
    </div>
    <LoadingSkeleton className="h-64" />
  </div>
);

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <CurrencyProvider>
        <AuthProvider>
          <QueryClientProvider client={queryClient}>
            <Router>
              <Routes>
                <Route path="/" element={<Layout />}>
                  <Route
                    index
                    element={
                      <Suspense fallback={<PageSkeleton />}>
                        <Dashboard />
                      </Suspense>
                    }
                  />
                  <Route
                    path="login"
                    element={
                      <Suspense fallback={<PageSkeleton />}>
                        <Login />
                      </Suspense>
                    }
                  />
                  <Route
                    path="register"
                    element={
                      <Suspense fallback={<PageSkeleton />}>
                        <Register />
                      </Suspense>
                    }
                  />
                  <Route
                    path="company/:ticker"
                    element={
                      <Suspense fallback={<PageSkeleton />}>
                        <CompanyAnalysis />
                      </Suspense>
                    }
                  />
                  <Route
                    path="portfolio"
                    element={
                      <ProtectedRoute>
                        <Suspense fallback={<PageSkeleton />}>
                          <Portfolio />
                        </Suspense>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="watchlist"
                    element={
                      <ProtectedRoute>
                        <Suspense fallback={<PageSkeleton />}>
                          <Watchlist />
                        </Suspense>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="settings"
                    element={
                      <Suspense fallback={<PageSkeleton />}>
                        <Settings />
                      </Suspense>
                    }
                  />
                </Route>
              </Routes>
            </Router>
          </QueryClientProvider>
        </AuthProvider>
      </CurrencyProvider>
    </ThemeProvider>
  );
};

export default App;
