
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const linkClass = ({ isActive }) =>
        `rounded-lg px-3 py-2 text-sm font-medium transition ${
            isActive
                ? "bg-blue-700 text-white"
                : "text-slate-200 hover:bg-slate-700 hover:text-white"
        }`;

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    return (
        <nav className="bg-slate-900 text-white shadow-lg">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">

                <Link to="/" className="text-2xl font-bold tracking-wide">
                    Library<span className="text-blue-400">MS</span>
                </Link>

                <div className="flex flex-wrap items-center gap-2">

                    <NavLink to="/" className={linkClass}>
                        Dashboard
                    </NavLink>

                    <NavLink to="/books" className={linkClass}>
                        Books
                    </NavLink>

                    <NavLink to="/my-issues" className={linkClass}>
                        My Issues
                    </NavLink>

                    <NavLink to="/profile" className={linkClass}>
                        Profile
                    </NavLink>

                    {user?.is_staff === true && (
                        <>
                            <NavLink
                                to="/admin-dashboard"
                                className={linkClass}
                            >
                                Admin
                            </NavLink>

                            <NavLink
                                to="/admin-library"
                                className={linkClass}
                            >
                                Library Management
                            </NavLink>
                        </>
                    )}

                    <button
                        onClick={handleLogout}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold hover:bg-red-700"
                    >
                        Logout
                    </button>

                </div>
            </div>
        </nav>
    );
}
