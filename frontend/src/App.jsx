import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import CustomerMenu from './pages/CustomerMenu';
import Billing from './pages/Billing';

// Dashboards
import AdminDashboard from './pages/AdminDashboard';
import StaffDashboard from './pages/StaffDashboard';
import KitchenDashboard from './pages/KitchenDashboard';

// Components
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Layout wrapper for authenticated dashboards
const LayoutWrapper = ({ children }) => {
  return (
    <div className="flex h-screen flex-col bg-slate-50 overflow-hidden">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        {children}
      </div>
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          
          {/* Public Login */}
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          
          {/* Public Customer Menu via QR - e.g. /menu?table=3 */}
          <Route path="/menu" element={<CustomerMenu />} />
          
          {/* Billing Page */}
          <Route path="/billing" element={<Billing />} />

          {/* Admin Panel - Admin mattum poga mudiyum */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <LayoutWrapper>
                  <AdminDashboard />
                </LayoutWrapper>
              </ProtectedRoute>
            }
          />

          {/* Staff Panel - Admin & Staff poga mudiyum */}
          <Route
            path="/staff"
            element={
              <ProtectedRoute allowedRoles={['admin', 'staff']}>
                <LayoutWrapper>
                  <StaffDashboard />
                </LayoutWrapper>
              </ProtectedRoute>
            }
          />

          {/* Kitchen Panel - Kitchen & Admin poga mudiyum */}
          <Route
            path="/kitchen"
            element={
              <ProtectedRoute allowedRoles={['kitchen', 'admin']}>
                <LayoutWrapper>
                  <KitchenDashboard />
                </LayoutWrapper>
              </ProtectedRoute>
            }
          />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;