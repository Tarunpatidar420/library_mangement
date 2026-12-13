
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        username: "",
        password: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        if (!form.username.trim()) {
            setError("Please enter your username.");
            return;
        }

        if (!form.password) {
            setError("Please enter your password.");
            return;
        }

        setLoading(true);

        try {
            const data = await login(
                form.username,
                form.password
            );

            // Admin and Student separate redirect
            if (data.is_staff === true) {
                navigate("/admin-dashboard", {
                    replace: true,
                });
            } else {
                navigate("/", {
                    replace: true,
                });
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Invalid username or password."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 to-blue-900 px-4 py-10">

            <form
                onSubmit={handleSubmit}
                className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl"
            >

                {/* Header */}
                <div className="mb-7 text-center">

                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-100 text-3xl">
                        📚
                    </div>

                    <h1 className="text-3xl font-bold text-slate-800">
                        Welcome Back
                    </h1>

                    <p className="mt-2 text-slate-500">
                        Login to your library account
                    </p>

                </div>

                {/* Error Message */}
                {error && (
                    <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                        {error}
                    </p>
                )}

                {/* Username */}
                <label className="mb-2 block text-sm font-semibold">
                    Username
                </label>

                <input
                    type="text"
                    className="mb-5 w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    value={form.username}
                    onChange={(e) =>
                        setForm({
                            ...form,
                            username: e.target.value,
                        })
                    }
                    placeholder="Enter username"
                    autoComplete="username"
                    required
                />

                {/* Password */}
                <label className="mb-2 block text-sm font-semibold">
                    Password
                </label>

                <input
                    type="password"
                    className="mb-2 w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    value={form.password}
                    onChange={(e) =>
                        setForm({
                            ...form,
                            password: e.target.value,
                        })
                    }
                    placeholder="Enter password"
                    autoComplete="current-password"
                    required
                />

                <p className="mb-6 text-xs text-gray-500">
                    Enter your registered password.
                </p>

                {/* Login Button */}
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading ? "Logging in..." : "Login"}
                </button>

                {/* Register */}
                <p className="mt-6 text-center text-sm text-slate-600">
                    Don't have an account?{" "}

                    <Link
                        to="/register"
                        className="font-semibold text-blue-600 hover:underline"
                    >
                        Register
                    </Link>
                </p>

            </form>

        </div>
    );
}
