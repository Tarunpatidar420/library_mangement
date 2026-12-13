
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        username: "",
        email: "",
        password: "",
        phone: "",
        address: "",
        enrollment_number: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === "phone") {
            if (!/^\d*$/.test(value) || value.length > 10) return;
        }

        if (name === "enrollment_number") {
            if (!/^[a-zA-Z0-9]*$/.test(value) || value.length > 13) return;
        }

        if (name === "password" && value.length > 16) return;

        setForm({ ...form, [name]: value });
    };

    const validateForm = () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const passwordRegex = /^[A-Z][A-Za-z0-9#$@]*$/;

        if (!emailRegex.test(form.email)) {
            return "Please enter a valid email address.";
        }

        if (form.password.length < 8 || form.password.length > 16) {
            return "Password must be between 8 and 16 characters.";
        }

        if (!passwordRegex.test(form.password)) {
            return "Password must start with a capital letter and contain only letters, numbers and # $ @.";
        }

        if (!/[A-Za-z]/.test(form.password)) {
            return "Password must contain letters.";
        }

        if (!/[0-9]/.test(form.password)) {
            return "Password must contain at least one number.";
        }

        const specialCount = (form.password.match(/[#$@]/g) || []).length;

        if (specialCount < 1 || specialCount > 2) {
            return "Password must contain 1 or 2 special symbols (# $ @).";
        }

        if (!/^\d{10}$/.test(form.phone)) {
            return "Mobile number must contain exactly 10 digits.";
        }

        if (!/^[A-Za-z0-9]{13}$/.test(form.enrollment_number)) {
            return "Enrollment number must contain exactly 13 alphanumeric characters.";
        }

        return "";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const validationError = validateForm();

        if (validationError) {
            setError(validationError);
            return;
        }

        setLoading(true);

        try {
            await register(form);
            navigate("/");
        } catch (err) {
            const data = err.response?.data;

            if (data && typeof data === "object") {
                const messages = Object.entries(data)
                    .map(([field, messages]) =>
                        `${field}: ${Array.isArray(messages) ? messages.join(", ") : messages}`
                    )
                    .join("\n");

                setError(messages || "Registration failed.");
            } else {
                setError("Registration failed. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    const fields = [
        ["username", "Username"],
        ["email", "Email"],
        ["password", "Password"],
        ["phone", "Phone"],
        ["enrollment_number", "Enrollment Number"],
    ];

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 to-blue-900 px-4 py-10">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-2xl"
            >
                <h1 className="mb-2 text-center text-3xl font-bold text-slate-800">
                    Create Account
                </h1>

                <p className="mb-6 text-center text-slate-500">
                    Register as a library student
                </p>

                {error && (
                    <p className="mb-4 whitespace-pre-line rounded-lg bg-red-50 p-3 text-sm text-red-600">
                        {error}
                    </p>
                )}

                {fields.map(([name, label]) => (
                    <div key={name} className="mb-4">
                        <label className="mb-2 block text-sm font-semibold">
                            {label}
                        </label>

                        <input
                            name={name}
                            type={
                                name === "password"
                                    ? "password"
                                    : name === "email"
                                    ? "email"
                                    : "text"
                            }
                            value={form[name]}
                            onChange={handleChange}
                            required
                            maxLength={
                                name === "phone" || name === "enrollment_number"
                                    ? 13
                                    : name === "password"
                                    ? 16
                                    : undefined
                            }
                            minLength={
                                name === "phone"
                                    ? 10
                                    : name === "enrollment_number"
                                    ? 13
                                    : name === "password"
                                    ? 8
                                    : undefined
                            }
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                            placeholder={
                                name === "password"
                                    ? "8-16 characters"
                                    : name === "enrollment_number"
                                    ? "13 alphanumeric characters"
                                    : `Enter ${label.toLowerCase()}`
                            }
                        />

                        {name === "password" && (
                            <p className="mt-1 text-xs text-gray-500">
                                8-16 characters, capital first letter,
                                numbers and 1-2 symbols (# $ @).
                            </p>
                        )}

                        {name === "phone" && (
                            <p className="mt-1 text-xs text-gray-500">
                                Enter exactly 10 digits.
                            </p>
                        )}

                        {name === "enrollment_number" && (
                            <p className="mt-1 text-xs text-gray-500">
                                Enter exactly 13 letters and numbers.
                            </p>
                        )}
                    </div>
                ))}

                <label className="mb-2 block text-sm font-semibold">
                    Address
                </label>

                <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    rows="3"
                    className="mb-6 w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                    placeholder="Enter address"
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                    {loading ? "Creating account..." : "Register"}
                </button>

                <p className="mt-5 text-center text-sm text-slate-600">
                    Already registered?{" "}
                    <Link to="/login" className="font-semibold text-blue-600">
                        Login
                    </Link>
                </p>
            </form>
        </div>
    );
}
