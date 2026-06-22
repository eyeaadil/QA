import { Routes, Route, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import HomePage from './pages/HomePage';
import RepoOverview from './pages/RepoOverview';
import RouteDetail from './pages/RouteDetail';
import TestDetail from './pages/TestDetail';
import RunDetail from './pages/RunDetail';
import SandboxPage from './pages/SandboxPage';
import SuitesPage from './pages/SuitesPage';
import Dashboard from './pages/Dashboard';
import Onboarding from './pages/Onboarding';
import SettingsPage from './pages/Settings';

export default function App() {
  const location = useLocation();
  const isLanding = location.pathname === '/';

  // Landing page has no sidebar layout
  if (isLanding) {
    return (
      <Routes>
        <Route path="/" element={<LandingPage />} />
      </Routes>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/app/dashboard" element={<Dashboard />} />
        <Route path="/app/onboarding" element={<Onboarding />} />
        <Route path="/app/settings" element={<SettingsPage />} />
        <Route path="/app" element={<HomePage />} />
        <Route path="/app/sandbox" element={<SandboxPage />} />
        <Route path="/app/suites" element={<SuitesPage />} />
        <Route path="/app/repos/:id" element={<RepoOverview />} />
        <Route path="/app/repos/:repoId/routes/:routeId" element={<RouteDetail />} />
        <Route path="/app/repos/:repoId/tests/:testId" element={<TestDetail />} />
        <Route path="/app/repos/:repoId/runs/:runId" element={<RunDetail />} />
      </Routes>
    </Layout>
  );
}
