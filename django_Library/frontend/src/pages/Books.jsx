
import { useEffect, useState } from "react";

import API from "../api/axios";

const MEDIA_BASE_URL = "http://127.0.0.1:8000";

export default function Books() {
    const [books, setBooks] = useState([]);
    const [students, setStudents] = useState([]);
    const [studentId, setStudentId] = useState("");
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("info");
    const [loading, setLoading] = useState(true);
    const [studentsLoading, setStudentsLoading] = useState(false);
    const [issuing, setIssuing] = useState(null);

    // Logged-in user
    let user = {};

    try {
        user = JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
        user = {};
    }

    const isAdmin =
        user.is_staff === true ||
        user.is_staff === "true" ||
        user.role === "admin";

    // Display message
    const showMessage = (text, type = "info") => {
        setMessage(text);
        setMessageType(type);
    };

    // Fetch books
    const fetchBooks = async () => {
        try {
            setLoading(true);

            const response = await API.get("books/", {
                params: { search },
            });

            const data = response.data.results || response.data;
            setBooks(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Books Error:", error.response?.data);
            showMessage("Unable to load books.", "error");
        } finally {
            setLoading(false);
        }
    };

    // Fetch students - Admin only
    const fetchStudents = async () => {
        if (!isAdmin) return;

        try {
            setStudentsLoading(true);

            const response = await API.get("students/");

            const data = response.data.results || response.data;

            setStudents(Array.isArray(data) ? data : []);

            console.log("Students:", data);

            if (!data || data.length === 0) {
                showMessage("No students found.", "info");
            }
        } catch (error) {
            console.error("Students Error:", error.response?.data);

            if (error.response?.status === 401) {
                showMessage("Please login again.", "error");
            } else if (error.response?.status === 403) {
                showMessage("Admin permission required.", "error");
            } else {
                showMessage("Unable to load students.", "error");
            }
        } finally {
            setStudentsLoading(false);
        }
    };

    // Load books when search changes
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchBooks();
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    // Load students for admin
    useEffect(() => {
        if (isAdmin) {
            fetchStudents();
        }
    }, [isAdmin]);

    // Issue book
    const issueBook = async (bookId) => {
        setMessage("");

        if (isAdmin && !studentId) {
            showMessage("Please select a student first.", "error");
            return;
        }

        try {
            setIssuing(bookId);

            const payload = isAdmin
                ? {
                    book: bookId,
                    student: Number(studentId),
                }
                : {
                    book: bookId,
                };

            const response = await API.post("issues/", payload);

            showMessage(
                response.data.message || "Book issued successfully!",
                "success"
            );

            setStudentId("");

            await fetchBooks();
        } catch (error) {
            console.error("Issue Book Error:", error.response?.data);

            const errorData = error.response?.data;

            const errorMessage =
                errorData?.message ||
                errorData?.detail ||
                errorData?.student?.[0] ||
                errorData?.book?.[0] ||
                "Unable to issue book.";

            showMessage(errorMessage, "error");
        } finally {
            setIssuing(null);
        }
    };

    // Student display name
    const getStudentName = (student) => {
        return (
            student.user?.username ||
            student.username ||
            student.name ||
            student.enrollment_number ||
            `Student ${student.id}`
        );
    };

    // Image URL
    const getImageUrl = (image) => {
        if (!image) return "";

        if (image.startsWith("http")) {
            return image;
        }

        return `${MEDIA_BASE_URL}${image.startsWith("/") ? "" : "/"}${image}`;
    };

    return (
        <main className="mx-auto max-w-7xl px-5 py-10">

            {/* Heading */}
            <h1 className="text-3xl font-bold text-slate-800">
                Books Library
            </h1>

            <p className="mt-2 text-slate-500">
                Explore and issue available books.
            </p>

            {/* Admin Student Dropdown */}
            {isAdmin && (
                <div className="mt-6 max-w-sm">

                    <label className="mb-2 block font-semibold">
                        Select Student
                    </label>

                    <select
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        disabled={studentsLoading}
                        className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-blue-500"
                    >
                        <option value="">
                            {studentsLoading
                                ? "Loading students..."
                                : "Choose Student"}
                        </option>

                        {students.map((student) => (
                            <option
                                key={student.id}
                                value={student.id}
                            >
                                {getStudentName(student)}
                            </option>
                        ))}
                    </select>

                    {students.length === 0 && !studentsLoading && (
                        <button
                            onClick={fetchStudents}
                            className="mt-2 text-sm text-blue-600 underline"
                        >
                            Reload Students
                        </button>
                    )}
                </div>
            )}

            {/* Search */}
            <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search books..."
                className="mt-6 w-full max-w-sm rounded-xl border border-slate-300 p-3 outline-none focus:border-blue-500"
            />

            {/* Message */}
            {message && (
                <div
                    className={`mt-5 rounded-lg p-3 ${
                        messageType === "error"
                            ? "bg-red-100 text-red-700"
                            : messageType === "success"
                            ? "bg-green-100 text-green-700"
                            : "bg-blue-100 text-blue-700"
                    }`}
                >
                    {message}
                </div>
            )}

            {/* Books */}
            {loading ? (
                <p className="mt-10 text-slate-500">
                    Loading books...
                </p>
            ) : books.length === 0 ? (
                <p className="mt-10 text-slate-500">
                    No books found.
                </p>
            ) : (
                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

                    {books.map((book) => (
                        <article
                            key={book.id}
                            className="overflow-hidden rounded-2xl bg-white p-6 shadow ring-1 ring-slate-200"
                        >

                            {/* Book Image */}
                            <div className="mb-4 flex h-44 items-center justify-center overflow-hidden rounded-xl bg-blue-50">

                                {book.image ? (
                                    <img
                                        src={getImageUrl(book.image)}
                                        alt={book.title}
                                        className="h-full w-full object-contain"
                                        onError={(e) => {
                                            e.currentTarget.style.display = "none";
                                            e.currentTarget.parentElement.innerHTML = "📘";
                                        }}
                                    />
                                ) : (
                                    <span className="text-6xl">
                                        📘
                                    </span>
                                )}

                            </div>

                            {/* Book Details */}
                            <h2 className="text-xl font-bold text-slate-800">
                                {book.title}
                            </h2>

                            <p className="mt-2 text-slate-500">
                                By {book.author}
                            </p>

                            <p className="mt-2 text-sm text-slate-500">
                                ISBN: {book.isbn}
                            </p>

                            <p className="mt-3 text-sm text-slate-600">
                                Total Quantity: {book.quantity}
                            </p>

                            <p className="mt-2">
                                Available:{" "}
                                <b>{book.available_quantity}</b>
                            </p>

                            {/* Issue Button */}
                            <button
                                disabled={
                                    book.available_quantity <= 0 ||
                                    issuing === book.id ||
                                    (isAdmin && !studentId)
                                }
                                onClick={() => issueBook(book.id)}
                                className="mt-5 w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                            >
                                {issuing === book.id
                                    ? "Issuing..."
                                    : book.available_quantity <= 0
                                    ? "Not Available"
                                    : "Issue Book"}
                            </button>

                        </article>
                    ))}

                </div>
            )}

        </main>
    );
}
