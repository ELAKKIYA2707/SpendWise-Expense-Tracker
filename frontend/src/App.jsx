
import { useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate
} from "react-router-dom";

import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";

import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Expenses from "./pages/Expenses";
import Income from "./pages/Income";
import Budgets from "./pages/Budgets";
import Reports from "./pages/Reports";
import Profile from "./pages/Profile";

import ProtectedRoute from "./components/ProtectedRoute";

import {
  AuthProvider,
  useAuth
} from "./context/AuthContext";

import {
  Wallet,
  TrendingUp,
  PiggyBank,
  ChartNoAxesCombined,
  UserRound
} from "lucide-react";

const pageInfo = {
  "/dashboard": {
    title: "Dashboard",
    icon: Wallet,
    description: "Your financial overview"
  },

  "/expenses": {
    title: "Expenses",
    icon: Wallet,
    description: "Manage and track your spending"
  },

  "/income": {
    title: "Income",
    icon: TrendingUp,
    description: "Manage your income sources"
  },

  "/budgets": {
    title: "Budgets",
    icon: PiggyBank,
    description: "Plan and manage your monthly budgets"
  },

  "/reports": {
    title: "Reports & Analytics",
    icon: ChartNoAxesCombined,
    description: "Understand your financial patterns"
  },

  "/profile": {
    title: "My Profile",
    icon: UserRound,
    description: "Manage your account settings"
  }
};

// Protected application layout
function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const location = useLocation();

  const current = pageInfo[location.pathname] || {
    title: "SpendWise",
    description: "Your personal finance workspace"
  };

  return (
    <div className="app-shell">

      <Sidebar
        open={sidebarOpen}
        close={() => setSidebarOpen(false)}
      />

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,.55)",
            zIndex: 15
          }}
        />
      )}

      <main className="main-area">

        <Topbar
          title={current.title}
          onMenu={() => setSidebarOpen(true)}
        />

        <Routes>

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/expenses"
            element={<Expenses />}
          />

          <Route
            path="/income"
            element={<Income />}
          />

          <Route
            path="/budgets"
            element={<Budgets />}
          />

          <Route
            path="/reports"
            element={<Reports />}
          />

          <Route
            path="/profile"
            element={<Profile />}
          />

          <Route
            path="*"
            element={<Navigate to="/dashboard" replace />}
          />

        </Routes>

      </main>

    </div>
  );
}

// Authentication and public routes
function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>

      {/* Landing page */}
      <Route
        path="/"
        element={
          isAuthenticated
            ? <Navigate to="/dashboard" replace />
            : <Landing />
        }
      />

      {/* Login */}
      <Route
        path="/login"
        element={
          isAuthenticated
            ? <Navigate to="/dashboard" replace />
            : <Login />
        }
      />

      {/* Register */}
      <Route
        path="/register"
        element={
          isAuthenticated
            ? <Navigate to="/dashboard" replace />
            : <Register />
        }
      />

      {/* Protected pages */}
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      />

    </Routes>
  );
}

// Root application
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

