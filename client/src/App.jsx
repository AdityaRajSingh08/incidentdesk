import { Route, Routes } from 'react-router';
import { AuthLayout } from './components/AuthLayout.jsx';
import { Layout } from './components/Layout.jsx';
import { GuestOnly, RequireLogin } from './components/RouteGuards.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { Board } from './pages/Board.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { IncidentDetail } from './pages/IncidentDetail.jsx';
import { EditIncident, NewIncident } from './pages/IncidentForm.jsx';
import { Incidents } from './pages/Incidents.jsx';
import { Login } from './pages/Login.jsx';
import { NotFound } from './pages/NotFound.jsx';
import { Register } from './pages/Register.jsx';

export function App() {
  const { status, loadUser } = useAuth();

  if (status === 'loading') {
    return <main className="page"><p className="muted" role="status">Loading…</p></main>;
  }
  if (status === 'error') {
    return (
      <main className="page">
        <h1>Cannot reach the server</h1>
        <p className="muted">Check that the API is running, then try again.</p>
        <button type="button" onClick={loadUser}>Try again</button>
      </main>
    );
  }

  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
      </Route>
      <Route element={<RequireLogin />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="/board" element={<Board />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/incidents/new" element={<NewIncident />} />
          <Route path="/incidents/:id" element={<IncidentDetail />} />
          <Route path="/incidents/:id/edit" element={<EditIncident />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
