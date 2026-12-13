
import { useEffect, useState } from "react";
import API from "../api/axios";

const emptyForm = {
    username: "",
    email: "",
    enrollment_number: "",
    phone: "",
    address: "",
};

export default function AdminLibraryManagement() {
    const [activeTab, setActiveTab] = useState("history");

    const [issues, setIssues] = useState([]);
    const [students, setStudents] = useState([]);

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);

    const loadData = async () => {
        setLoading(true);
        setError("");

        try {
            const [issueResponse, studentResponse] = await Promise.all([
                API.get("all-issues/"),
                API.get("students/"),
            ]);

            const issueData =
                issueResponse.data.results || issueResponse.data;

            const studentData =
                studentResponse.data.results || studentResponse.data;

            setIssues(Array.isArray(issueData) ? issueData : []);
            setStudents(Array.isArray(studentData) ? studentData : []);

        } catch (err) {
            console.error("Admin data error:", err.response?.data);

            setError(
                err.response?.data?.detail ||
                err.response?.data?.message ||
                "Unable to load admin records. Please login as admin."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const formatDate = (date) => {
        if (!date) return "Not returned";

        return new Date(date + "T00:00:00").toLocaleDateString("en-IN");
    };

    const filteredIssues = issues.filter((issue) => {
        const query = search.toLowerCase();

        const matchesSearch =
            (issue.student_name || "").toLowerCase().includes(query) ||
            (issue.enrollment_number || "").toLowerCase().includes(query) ||
            (issue.book_title || "").toLowerCase().includes(query) ||
            (issue.author || "").toLowerCase().includes(query);

        const matchesStatus =
            statusFilter === "all" ||
            (statusFilter === "issued" && !issue.is_returned) ||
            (statusFilter === "returned" && issue.is_returned);

        return matchesSearch && matchesStatus;
    });

    const filteredStudents = students.filter((student) => {
        const query = search.toLowerCase();

        return (
            (student.username || "").toLowerCase().includes(query) ||
            (student.email || "").toLowerCase().includes(query) ||
            (student.enrollment_number || "").toLowerCase().includes(query) ||
            (student.phone || "").toLowerCase().includes(query)
        );
    });

    const startEdit = (student) => {
        setEditingId(student.id);

        setForm({
            username: student.username || "",
            email: student.email || "",
            enrollment_number: student.enrollment_number || "",
            phone: student.phone || "",
            address: student.address || "",
        });

        setMessage("");
        setError("");
    };

    const cancelEdit = () => {
        setEditingId(null);
        setForm(emptyForm);
    };

    const handleFormChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const updateStudent = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setMessage("");

            await API.patch(`students/${editingId}/`, form);

            setMessage("Student updated successfully.");
            cancelEdit();
            await loadData();

        } catch (err) {
            console.error("Update error:", err.response?.data);

            const data = err.response?.data;

            setError(
                data?.username?.[0] ||
                data?.email?.[0] ||
                data?.enrollment_number?.[0] ||
                data?.detail ||
                "Unable to update student."
            );
        } finally {
            setSaving(false);
        }
    };

    const deleteStudent = async (student) => {
        const confirmDelete = window.confirm(
            `Delete student "${student.username}"? This action cannot be undone.`
        );

        if (!confirmDelete) return;

        try {
            setError("");
            setMessage("");

            await API.delete(`students/${student.id}/`);

            setMessage("Student deleted successfully.");

            if (editingId === student.id) {
                cancelEdit();
            }

            await loadData();

        } catch (err) {
            console.error("Delete error:", err.response?.data);

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to delete student."
            );
        }
    };

    const issuedCount = issues.filter(
        (issue) => !issue.is_returned
    ).length;

    const returnedCount = issues.filter(
        (issue) => issue.is_returned
    ).length;

    return (
        <main className="mx-auto max-w-7xl p-5 sm:p-8">

            {/* Page Header */}
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">
                        Library Management
                    </h1>
                    <p className="mt-2 text-slate-500">
                        Manage student records and book issue history.
                    </p>
                </div>

                <button
                    onClick={loadData}
                    className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
                >
                    Refresh Data
                </button>
            </div>

            {/* Messages */}
            {message && (
                <div className="mb-5 rounded-lg bg-green-100 p-4 text-green-700">
                    {message}
                </div>
            )}

            {error && (
                <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
                    {error}
                </div>
            )}

            {/* Summary */}
            <div className="mb-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                <div className="rounded-xl bg-white p-5 shadow">
                    <p className="text-slate-500">Total Students</p>
                    <h2 className="mt-2 text-3xl font-bold">
                        {students.length}
                    </h2>
                </div>

                <div className="rounded-xl bg-white p-5 shadow">
                    <p className="text-slate-500">Total Issue Records</p>
                    <h2 className="mt-2 text-3xl font-bold">
                        {issues.length}
                    </h2>
                </div>

                <div className="rounded-xl bg-white p-5 shadow">
                    <p className="text-slate-500">Currently Issued</p>
                    <h2 className="mt-2 text-3xl font-bold text-orange-600">
                        {issuedCount}
                    </h2>
                </div>

                <div className="rounded-xl bg-white p-5 shadow">
                    <p className="text-slate-500">Returned Books</p>
                    <h2 className="mt-2 text-3xl font-bold text-green-600">
                        {returnedCount}
                    </h2>
                </div>

            </div>

            {/* Tabs */}
            <div className="mb-6 flex flex-wrap gap-3 border-b pb-3">

                <button
                    onClick={() => {
                        setActiveTab("history");
                        setSearch("");
                        setError("");
                    }}
                    className={`rounded-lg px-5 py-3 font-semibold ${
                        activeTab === "history"
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-700"
                    }`}
                >
                    Book Issue History
                </button>

                <button
                    onClick={() => {
                        setActiveTab("students");
                        setSearch("");
                        setError("");
                    }}
                    className={`rounded-lg px-5 py-3 font-semibold ${
                        activeTab === "students"
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-700"
                    }`}
                >
                    Manage Students
                </button>

            </div>

            {loading ? (
                <div className="rounded-xl bg-white p-10 text-center shadow">
                    Loading records...
                </div>
            ) : (
                <>
                    {/* ISSUE HISTORY TAB */}
                    {activeTab === "history" && (
                        <section>

                            <div className="mb-5 flex flex-col gap-3 sm:flex-row">

                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search student or book..."
                                    className="w-full rounded-lg border p-3"
                                />

                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="rounded-lg border p-3 sm:w-52"
                                >
                                    <option value="all">All Records</option>
                                    <option value="issued">Currently Issued</option>
                                    <option value="returned">Returned</option>
                                </select>

                            </div>

                            <div className="overflow-x-auto rounded-xl bg-white shadow">

                                <table className="w-full min-w-[950px] text-left">

                                    <thead className="bg-slate-800 text-white">
                                        <tr>
                                            <th className="p-4">#</th>
                                            <th className="p-4">Student</th>
                                            <th className="p-4">Enrollment</th>
                                            <th className="p-4">Book</th>
                                            <th className="p-4">Author</th>
                                            <th className="p-4">Issue Date</th>
                                            <th className="p-4">Return Date</th>
                                            <th className="p-4">Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredIssues.length === 0 ? (
                                            <tr>
                                                <td colSpan="8" className="p-8 text-center text-slate-500">
                                                    No issue records found.
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredIssues.map((issue, index) => (
                                                <tr key={issue.id} className="border-b hover:bg-slate-50">
                                                    <td className="p-4">{index + 1}</td>
                                                    <td className="p-4 font-semibold">
                                                        {issue.student_name || "N/A"}
                                                    </td>
                                                    <td className="p-4">
                                                        {issue.enrollment_number || "N/A"}
                                                    </td>
                                                    <td className="p-4 font-semibold">
                                                        {issue.book_title || "N/A"}
                                                    </td>
                                                    <td className="p-4">
                                                        {issue.author || "N/A"}
                                                    </td>
                                                    <td className="p-4">
                                                        {formatDate(issue.issue_date)}
                                                    </td>
                                                    <td className="p-4">
                                                        {formatDate(issue.return_date)}
                                                    </td>
                                                    <td className="p-4">
                                                        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${
                                                            issue.is_returned
                                                                ? "bg-green-100 text-green-700"
                                                                : "bg-orange-100 text-orange-700"
                                                        }`}>
                                                            {issue.is_returned ? "Returned" : "Issued"}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>

                                </table>
                            </div>
                        </section>
                    )}

                    {/* MANAGE STUDENTS TAB */}
                    {activeTab === "students" && (
                        <section>

                            {editingId !== null && (
                                <form
                                    onSubmit={updateStudent}
                                    className="mb-7 rounded-xl bg-white p-6 shadow"
                                >
                                    <h2 className="mb-5 text-xl font-bold">
                                        Update Student
                                    </h2>

                                    <div className="grid gap-4 sm:grid-cols-2">

                                        {[
                                            ["username", "Username"],
                                            ["email", "Email"],
                                            ["enrollment_number", "Enrollment Number"],
                                            ["phone", "Phone"],
                                        ].map(([name, label]) => (
                                            <div key={name}>
                                                <label className="mb-2 block font-semibold">
                                                    {label}
                                                </label>
                                                <input
                                                    name={name}
                                                    type={name === "email" ? "email" : "text"}
                                                    value={form[name]}
                                                    onChange={handleFormChange}
                                                    required={name === "username" || name === "enrollment_number"}
                                                    className="w-full rounded-lg border p-3"
                                                />
                                            </div>
                                        ))}

                                        <div className="sm:col-span-2">
                                            <label className="mb-2 block font-semibold">
                                                Address
                                            </label>
                                            <textarea
                                                name="address"
                                                rows="3"
                                                value={form.address}
                                                onChange={handleFormChange}
                                                className="w-full rounded-lg border p-3"
                                            />
                                        </div>

                                    </div>

                                    <div className="mt-5 flex flex-wrap gap-3">
                                        <button
                                            type="submit"
                                            disabled={saving}
                                            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white disabled:bg-slate-400"
                                        >
                                            {saving ? "Saving..." : "Save Changes"}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={cancelEdit}
                                            className="rounded-lg bg-slate-200 px-6 py-3 font-semibold"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            )}

                            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <h2 className="text-xl font-bold">
                                    Registered Students ({students.length})
                                </h2>

                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search students..."
                                    className="w-full rounded-lg border p-3 sm:max-w-sm"
                                />
                            </div>

                            <div className="overflow-x-auto rounded-xl bg-white shadow">

                                <table className="w-full min-w-[850px] text-left">

                                    <thead className="bg-slate-800 text-white">
                                        <tr>
                                            <th className="p-4">ID</th>
                                            <th className="p-4">Username</th>
                                            <th className="p-4">Email</th>
                                            <th className="p-4">Enrollment</th>
                                            <th className="p-4">Phone</th>
                                            <th className="p-4">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredStudents.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" className="p-8 text-center text-slate-500">
                                                    No students found.
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredStudents.map((student) => (
                                                <tr key={student.id} className="border-b hover:bg-slate-50">
                                                    <td className="p-4">{student.id}</td>
                                                    <td className="p-4 font-semibold">
                                                        {student.username}
                                                    </td>
                                                    <td className="p-4">
                                                        {student.email || "N/A"}
                                                    </td>
                                                    <td className="p-4">
                                                        {student.enrollment_number || "N/A"}
                                                    </td>
                                                    <td className="p-4">
                                                        {student.phone || "N/A"}
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => startEdit(student)}
                                                                className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white"
                                                            >
                                                                Edit
                                                            </button>

                                                            <button
                                                                onClick={() => deleteStudent(student)}
                                                                className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white"
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>

                                </table>
                            </div>
                        </section>
                    )}
                </>
            )}

        </main>
    );
}
