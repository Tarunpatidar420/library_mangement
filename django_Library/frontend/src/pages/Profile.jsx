
import { useEffect, useState } from "react";
import API from "../api/axios";

function Profile() {
    const [profile, setProfile] = useState({
        username: "",
        email: "",
        phone: "",
        address: "",
        enrollment_number: "",
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState(false);

    // Fetch Profile
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await API.get("profile/");
                setProfile(response.data);
            } catch (err) {
                setError(true);
                setMessage(
                    err.response?.data?.detail || "Unable to load profile"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    // Handle Input Change
    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === "phone") {
            if (!/^\d*$/.test(value) || value.length > 10) {
                return;
            }
        }

        setProfile({
            ...profile,
            [name]: value,
        });
    };

    // Validate Profile
    const validateForm = () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(profile.email)) {
            return "Please enter a valid email address.";
        }

        if (!/^\d{10}$/.test(profile.phone)) {
            return "Phone number must contain exactly 10 digits.";
        }

        return "";
    };

    // Update Profile
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setError(false);

        const validationError = validateForm();

        if (validationError) {
            setError(true);
            setMessage(validationError);
            return;
        }

        setSaving(true);

        try {
            const response = await API.put("profile/", {
                email: profile.email,
                phone: profile.phone,
                address: profile.address,
            });

            setProfile(response.data);
            setError(false);
            setMessage("Profile updated successfully!");
        } catch (err) {
            const data = err.response?.data;

            const errorMessage =
                typeof data === "object" && data !== null
                    ? Object.entries(data)
                        .map(([field, messages]) =>
                            `${field}: ${
                                Array.isArray(messages)
                                    ? messages.join(", ")
                                    : messages
                            }`
                        )
                        .join("\n")
                    : "Profile update failed";

            setError(true);
            setMessage(errorMessage || "Profile update failed");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="text-center mt-10">
                Loading Profile...
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto mt-10 p-6">
            <div className="bg-white rounded-xl shadow-lg p-8">

                <h1 className="text-3xl font-bold text-gray-800 mb-6">
                    My Profile
                </h1>

                {message && (
                    <div className={`mb-4 p-3 rounded whitespace-pre-line ${
                        error
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                    }`}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Username */}
                    <div>
                        <label className="block font-medium mb-2">
                            Username
                        </label>

                        <input
                            type="text"
                            value={profile.username}
                            readOnly
                            className="w-full border rounded-lg p-3 bg-gray-100"
                        />
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block font-medium mb-2">
                            Email
                        </label>

                        <input
                            type="email"
                            name="email"
                            value={profile.email}
                            onChange={handleChange}
                            required
                            className="w-full border rounded-lg p-3 focus:border-blue-500 outline-none"
                            placeholder="Enter email address"
                        />
                    </div>

                    {/* Enrollment Number */}
                    <div>
                        <label className="block font-medium mb-2">
                            Enrollment Number
                        </label>

                        <input
                            type="text"
                            value={profile.enrollment_number}
                            readOnly
                            className="w-full border rounded-lg p-3 bg-gray-100"
                        />
                    </div>

                    {/* Phone Number */}
                    <div>
                        <label className="block font-medium mb-2">
                            Phone Number
                        </label>

                        <input
                            type="text"
                            name="phone"
                            value={profile.phone}
                            onChange={handleChange}
                            maxLength={10}
                            inputMode="numeric"
                            required
                            className="w-full border rounded-lg p-3 focus:border-blue-500 outline-none"
                            placeholder="Enter 10 digit phone number"
                        />

                        <p className="text-xs text-gray-500 mt-1">
                            Enter exactly 10 digits.
                        </p>
                    </div>

                    {/* Address */}
                    <div>
                        <label className="block font-medium mb-2">
                            Address
                        </label>

                        <textarea
                            name="address"
                            value={profile.address || ""}
                            onChange={handleChange}
                            rows="4"
                            className="w-full border rounded-lg p-3 focus:border-blue-500 outline-none"
                            placeholder="Enter your address"
                        />
                    </div>

                    {/* Update Button */}
                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-60"
                    >
                        {saving ? "Updating..." : "Update Profile"}
                    </button>

                </form>
            </div>
        </div>
    );
}

export default Profile;
