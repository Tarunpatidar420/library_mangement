import { useEffect, useState } from "react";
import API from "../api/axios";

export default function Dashboard() {
    const [books, setBooks] = useState([]);
    const [issues, setIssues] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                const [bookRes, issueRes] = await Promise.all([
                    API.get("books/"),
                    API.get("my-issues/"),
                ]);

                setBooks(bookRes.data.results || bookRes.data);
                setIssues(issueRes.data);
            } catch {
                setError("Dashboard data could not be loaded.");
            }
        };

        loadDashboard();
    }, []);

    const activeIssues = issues.filter((item) => !item.is_returned).length;

    const stats = [
        { title: "Total Books", value: books.length, icon: "📚" },
        { title: "My Issues", value: issues.length, icon: "📖" },
        { title: "Active Issues", value: activeIssues, icon: "⏳" },
    ];

    return (
        <main className="mx-auto max-w-7xl px-5 py-10">
            <h1 className="text-3xl font-bold text-slate-800">
                Student Dashboard
            </h1>
            <p className="mt-2 text-slate-500">
                Welcome to your library management portal.
            </p>

            {error && <p className="mt-5 text-red-600">{error}</p>}

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {stats.map((item) => (
                    <div key={item.title} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                        <div className="flex items-center justify-between">
                            <p className="font-medium text-slate-500">{item.title}</p>
                            <span className="text-3xl">{item.icon}</span>
                        </div>
                        <h2 className="mt-4 text-4xl font-bold text-slate-800">
                            {item.value}
                        </h2>
                    </div>
                ))}
            </div>

            <section className="mt-10 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <h2 className="text-xl font-bold text-slate-800">Recent Books</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {books.slice(0, 6).map((book) => (
                        <div key={book.id} className="rounded-xl border border-slate-200 p-4">
                            <h3 className="font-bold text-slate-800">{book.title}</h3>
                            <p className="mt-1 text-sm text-slate-500">{book.author}</p>
                            <p className="mt-3 text-sm">
                                Available: <b>{book.available_quantity}</b>
                            </p>
                        </div>
                    ))}
                </div>
            </section>
        </main>
    );
}