import { BrowserRouter, Route, Routes } from 'react-router';
import Layout from './components/Layout.jsx';
import Notice from './components/Notice.jsx';
import RequireUser from './components/RequireUser.jsx';
import { AuthProvider } from './hooks/useAuth.jsx';
import AccountPage from './pages/account/AccountPage.jsx';
import DashboardPage from './pages/dashboard/DashboardPage.jsx';
import GroupDetailsPage from './pages/group-details/GroupDetailsPage.jsx';
import GroupsPage from './pages/groups/GroupsPage.jsx';
import HomePage from './pages/home/HomePage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="register" element={<AccountPage key="register" mode="register" />} />
            <Route path="login" element={<AccountPage key="login" mode="login" />} />
            <Route element={<RequireUser />}>
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="groups" element={<GroupsPage />} />
              <Route path="groups/:id" element={<GroupDetailsPage />} />
            </Route>
            <Route path="*" element={<Notice type="error">This page does not exist.</Notice>} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
