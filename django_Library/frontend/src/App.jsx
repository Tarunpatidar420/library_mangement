
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";
import AdminLibraryManagement from "./pages/AdminLibraryManagement";
import {
    AuthProvider,
    useAuth
} from "./context/AuthContext";

import Navbar from "./components/Navbar";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Books from "./pages/Books";
import Profile from "./pages/Profile";
import MyIssues from "./pages/MyIssues";
import AdminDashboard from "./pages/AdminDashboard";

// Protected Route
function ProtectedRoute({ children }) {
    const { isAuthenticated } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

// Student Route
function StudentRoute({ children }) {
    const { isAuthenticated, isAdmin } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (isAdmin) {
        return <Navigate to="/admin-dashboard" replace />;
    }

    return children;
}

// Admin Route
function AdminRoute({ children }) {
    const { isAuthenticated, isAdmin } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }

    return children;
}

// Login / Register Redirect
function PublicRoute({ children }) {
    const { isAuthenticated, isAdmin } = useAuth();

    if (isAuthenticated) {
        return (
            <Navigate
                to={isAdmin ? "/admin-dashboard" : "/"}
                replace
            />
        );
    }

    return children;
}

// App Content
function AppContent() {
    const { isAuthenticated } = useAuth();

    return (
        <>
            {isAuthenticated && <Navbar />}

            <Routes>

                {/* Public Routes */}
                <Route
                    path="/login"
                    element={
                        <PublicRoute>
                            <Login />
                        </PublicRoute>
                    }
                />

                <Route
                    path="/register"
                    element={
                        <PublicRoute>
                            <Register />
                        </PublicRoute>
                    }
                />

                {/* Student Dashboard */}
                <Route
                    path="/"
                    element={
                        <StudentRoute>
                            <Dashboard />
                        </StudentRoute>
                    }
                />

                {/* Books */}
                <Route
                    path="/books"
                    element={
                        <ProtectedRoute>
                            <Books />
                        </ProtectedRoute>
                    }
                />

                {/* My Issues */}
                <Route
                    path="/my-issues"
                    element={
                        <ProtectedRoute>
                            <MyIssues />
                        </ProtectedRoute>
                    }
                />

                {/* Profile */}
                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <Profile />
                        </ProtectedRoute>
                    }
                />

                {/* Admin Dashboard */}
                <Route
                    path="/admin-dashboard"
                    element={
                        <AdminRoute>
                            <AdminDashboard />
                        </AdminRoute>
                    }
                />

                {/* Invalid Routes */}
                <Route
                    path="*"
                    element={
                        <Navigate
                            to="/"
                            replace
                        />
                    }
                />

                <Route
    path="/admin-library"
    element={
        <AdminRoute>
            <AdminLibraryManagement />
        </AdminRoute>
    }
/>

            </Routes>
        </>
    );
}

// Main App
export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <AppContent />
            </AuthProvider>
        </BrowserRouter>
    );
}
