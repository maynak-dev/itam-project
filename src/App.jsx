import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Assets from './pages/Assets';
import AssetDetail from './pages/AssetDetail';
import Employees from './pages/Employees';
import EmployeeDetail from './pages/EmployeeDetail';
import Requests from './pages/Requests';
import Assignments from './pages/Assignments';
import Returns from './pages/Returns';
import Maintenance from './pages/Maintenance';
import Licenses from './pages/Licenses';
import Reports from './pages/Reports';
import AuditLog from './pages/AuditLog';

function PrivateRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="assets" element={<Assets />} />
        <Route path="assets/:id" element={<AssetDetail />} />
        <Route path="employees" element={<PrivateRoute roles={['ADMIN','IT_TEAM','MANAGER']}><Employees /></PrivateRoute>} />
        <Route path="employees/:id" element={<PrivateRoute roles={['ADMIN','IT_TEAM','MANAGER']}><EmployeeDetail /></PrivateRoute>} />
        <Route path="requests" element={<Requests />} />
        <Route path="assignments" element={<PrivateRoute roles={['ADMIN','IT_TEAM']}><Assignments /></PrivateRoute>} />
        <Route path="returns" element={<PrivateRoute roles={['ADMIN','IT_TEAM']}><Returns /></PrivateRoute>} />
        <Route path="maintenance" element={<PrivateRoute roles={['ADMIN','IT_TEAM']}><Maintenance /></PrivateRoute>} />
        <Route path="licenses" element={<PrivateRoute roles={['ADMIN','IT_TEAM']}><Licenses /></PrivateRoute>} />
        <Route path="reports" element={<PrivateRoute roles={['ADMIN','IT_TEAM','MANAGER']}><Reports /></PrivateRoute>} />
        <Route path="audit" element={<PrivateRoute roles={['ADMIN']}><AuditLog /></PrivateRoute>} />
      </Route>
    </Routes>
  );
}
