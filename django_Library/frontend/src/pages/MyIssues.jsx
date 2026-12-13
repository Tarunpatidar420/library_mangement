
import { useEffect, useState } from "react";

import API from "../api/axios";

function MyIssues() {
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [returning, setReturning] = useState(null);

    // Fetch logged-in user's issued books
    const fetchIssues = async () => {
        try {
            setLoading(true);
            setMessage("");

            const response = await API.get("my-issues/");

            const data = response.data.results || response.data;

            setIssues(Array.isArray(data) ? data : []);

        } catch (error) {
            console.error("My Issues Error:", error.response?.data);

            if (error.response?.status === 401) {
                setMessage("Session expired. Please login again.");
            } else if (error.response?.status === 403) {
                setMessage("You are not authorized to view these books.");
            } else {
                setMessage(
                    error.response?.data?.detail ||
                    error.response?.data?.message ||
                    "Unable to load issued books."
                );
            }

            setIssues([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchIssues();
    }, []);

    // Return Book
    const handleReturn = async (issueId) => {
        try {
            setReturning(issueId);
            setMessage("");

            const response = await API.post(
                `issues/${issueId}/return_book/`
            );

            setMessage(
                response.data.message || "Book returned successfully!"
            );

            await fetchIssues();

        } catch (error) {
            console.error("Return Book Error:", error.response?.data);

            setMessage(
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Book return failed."
            );
        } finally {
            setReturning(null);
        }
    };

    if (loading) {
        return (
            <div className="mt-10 text-center text-lg">
                Loading issued books...
            </div>
        );
    }

    return (
        <main className="mx-auto max-w-6xl p-6">

            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-3xl font-bold text-slate-800">
                    My Issued Books
                </h1>

                <button
                    onClick={fetchIssues}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                >
                    Refresh
                </button>
            </div>

            {/* Message */}
            {message && (
                <div className="mb-5 rounded-lg bg-blue-100 p-3 text-blue-700">
                    {message}
                </div>
            )}

            {/* Empty State */}
            {issues.length === 0 ? (
                <div className="rounded-xl bg-white p-10 text-center shadow">
                    <div className="mb-3 text-5xl">📚</div>

                    <h2 className="text-xl font-semibold">
                        No Issued Books
                    </h2>

                    <p className="mt-2 text-gray-500">
                        You have not issued any books yet.
                    </p>
                </div>
            ) : (

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                    {issues.map((issue) => (
                        <article
                            key={issue.id}
                            className="rounded-xl bg-white p-6 shadow ring-1 ring-slate-200"
                        >

                            <h2 className="mb-3 text-xl font-bold text-slate-800">
                                📖 {issue.book_title || "Book"}
                            </h2>

                            <p className="mb-2 text-gray-600">
                                Author: {issue.author || "Not available"}
                            </p>

                            <p className="mb-2">
                                Issue Date: {issue.issue_date || "N/A"}
                            </p>

                            <p className="mb-3">
                                Return Date: {issue.return_date || "Not returned"}
                            </p>

                            <p className="mb-5">
                                Status:{" "}
                                <span
                                    className={
                                        issue.is_returned
                                            ? "font-semibold text-green-600"
                                            : "font-semibold text-orange-600"
                                    }
                                >
                                    {issue.is_returned
                                        ? "Returned"
                                        : "Issued"}
                                </span>
                            </p>

                            {!issue.is_returned && (
                                <button
                                    onClick={() => handleReturn(issue.id)}
                                    disabled={returning === issue.id}
                                    className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:bg-gray-400"
                                >
                                    {returning === issue.id
                                        ? "Returning..."
                                        : "Return Book"}
                                </button>
                            )}

                        </article>
                    ))}

                </div>
            )}

        </main>
    );
}

export default MyIssues;
