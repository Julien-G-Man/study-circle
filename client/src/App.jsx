import { BrowserRouter, Route, Routes } from 'react-router';
import AppShell from './components/AppShell.jsx';
import PublicLayout from './components/PublicLayout.jsx';
import SessionGate from './components/SessionGate.jsx';
import { AuthProvider } from './hooks/useAuth.jsx';
import AccountPage from './pages/account/AccountPage.jsx';
import DashboardPage from './pages/dashboard/DashboardPage.jsx';
import GroupDetailsPage from './pages/group-details/GroupDetailsPage.jsx';
import GroupsPage from './pages/groups/GroupsPage.jsx';
import HomePage from './pages/home/HomePage.jsx';
import NotFoundPage from './pages/not-found/NotFoundPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<SessionGate />}>
            <Route element={<AppShell />}>
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="groups" element={<GroupsPage />} />
              <Route path="groups/:id" element={<GroupDetailsPage />} />
            </Route>
            <Route element={<PublicLayout />}>
              <Route index element={<HomePage />} />
              <Route path="register" element={<AccountPage key="register" mode="register" />} />
              <Route path="login" element={<AccountPage key="login" mode="login" />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
