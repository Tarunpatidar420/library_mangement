
import { useEffect, useState } from "react";
import API from "../api/axios";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const initialForm = {
    title: "",
    author: "",
    isbn: "",
    category: "",
    description: "",
    quantity: 1,
  };

  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");

  const fetchDashboard = async () => {
    try {
      const response = await API.get("admin-dashboard/");
      setData(response.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load admin dashboard."
      );
    }
  };

  const fetchBooks = async () => {
    try {
      const response = await API.get("books/");
      setBooks(response.data.results || response.data);
    } catch (err) {
      setMessage("Unable to load books.");
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await API.get("categories/");
      setCategories(response.data.results || response.data);
    } catch (err) {
      setMessage("Unable to load categories.");
    }
  };

  useEffect(() => {
    fetchDashboard();
    fetchBooks();
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Open Add Form
  const handleAdd = () => {
    setEditingId(null);
    setForm(initialForm);
    setImage(null);
    setPreview("");
    setMessage("");
    setShowForm(true);
  };

  // Add or Update Book
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!form.category) {
      setMessage("Please select a category.");
      return;
    }

    try {
      const formData = new FormData();

      formData.append("title", form.title);
      formData.append("author", form.author);
      formData.append("isbn", form.isbn);
      formData.append("category", form.category);
      formData.append("description", form.description);
      formData.append("quantity", form.quantity);

      if (image) {
        formData.append("image", image);
      }

      if (editingId !== null) {
        const oldBook = books.find(
          (book) => book.id === editingId
        );

        if (!oldBook) {
          setMessage("Book not found.");
          return;
        }

        const issuedCount =
          Number(oldBook.quantity) -
          Number(oldBook.available_quantity);

        const quantity = Number(form.quantity);

        if (quantity < issuedCount) {
          setMessage(
            `At least ${issuedCount} copies are currently issued.`
          );
          return;
        }

        formData.append(
          "available_quantity",
          quantity - issuedCount
        );

        await API.patch(`books/${editingId}/`, formData);

        setMessage("Book updated successfully!");
      } else {
        formData.append("available_quantity", form.quantity);

        await API.post("books/", formData);

        setMessage("Book added successfully!");
      }

      setForm(initialForm);
      setEditingId(null);
      setImage(null);
      setPreview("");
      setShowForm(false);

      await fetchBooks();
      await fetchDashboard();

    } catch (err) {
      setMessage(
        JSON.stringify(
          err.response?.data || "Book upload failed."
        )
      );
    }
  };

  // Edit Book - Open Form with Existing Details
  const handleEdit = (book) => {
    setEditingId(book.id);

    setForm({
      title: book.title || "",
      author: book.author || "",
      isbn: book.isbn || "",
      category: String(book.category || ""),
      description: book.description || "",
      quantity: book.quantity || 1,
    });

    setImage(null);
    setPreview(book.image || "");
    setMessage("");
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Cancel Form
  const handleCancel = () => {
    setEditingId(null);
    setForm(initialForm);
    setImage(null);
    setPreview("");
    setShowForm(false);
    setMessage("");
  };

  // Delete Book
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this book?")) {
      return;
    }

    try {
      await API.delete(`books/${id}/`);
      setMessage("Book deleted successfully!");

      await fetchBooks();
      await fetchDashboard();

    } catch (err) {
      setMessage(
        JSON.stringify(err.response?.data || "Delete failed.")
      );
    }
  };

  const cards = data
    ? [
        ["Total Books", data.total_books, "📚"],
        ["Total Students", data.total_students, "🎓"],
        ["Categories", data.total_categories, "🗂️"],
        ["Issued Books", data.issued_books, "📖"],
        ["Returned Books", data.returned_books, "✅"],
        ["Available Books", data.available_books, "📗"],
      ]
    : [];

  return (
    <main className="max-w-7xl mx-auto px-5 py-10">

      <h1 className="text-3xl font-bold text-slate-800">
        Admin Dashboard
      </h1>

      <p className="mt-2 text-slate-500">
        Manage your library books and records.
      </p>

      {error && (
        <p className="mt-5 rounded bg-red-100 p-3 text-red-700">
          {error}
        </p>
      )}

      {message && (
        <p className="mt-5 rounded bg-blue-100 p-3 text-blue-700">
          {message}
        </p>
      )}

      {/* Dashboard Statistics */}
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([title, value, icon]) => (
          <div
            key={title}
            className="rounded-2xl bg-white p-6 shadow ring-1 ring-slate-200"
          >
            <div className="flex justify-between">
              <h2 className="font-semibold text-slate-500">
                {title}
              </h2>
              <span className="text-3xl">{icon}</span>
            </div>

            <p className="mt-4 text-4xl font-bold text-slate-800">
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Add Book Button */}
      {!showForm && (
        <button
          type="button"
          onClick={handleAdd}
          className="mt-10 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
        >
          + Add New Book
        </button>
      )}

      {/* Add / Edit Book Form */}
      {showForm && (
        <section className="mt-10 rounded-2xl bg-white p-6 shadow ring-1 ring-slate-200">

          <h2 className="mb-6 text-2xl font-bold">
            {editingId !== null ? "Edit Book" : "Add New Book"}
          </h2>

          <form
            onSubmit={handleSubmit}
            className="grid gap-4 md:grid-cols-2"
          >

            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Book Title"
              required
              className="rounded-lg border p-3"
            />

            <input
              name="author"
              value={form.author}
              onChange={handleChange}
              placeholder="Author Name"
              required
              className="rounded-lg border p-3"
            />

            <input
              name="isbn"
              value={form.isbn}
              onChange={handleChange}
              placeholder="ISBN Number"
              required
              className="rounded-lg border p-3"
            />

            <div className="md:col-span-2">
              <label className="mb-2 block font-semibold">
                Upload Book Image
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files[0];

                  if (file) {
                    setImage(file);
                    setPreview(URL.createObjectURL(file));
                  }
                }}
                className="w-full rounded-lg border p-3"
              />

              {preview && (
                <img
                  src={preview}
                  alt="Book Preview"
                  className="mt-4 h-40 w-32 rounded-lg object-cover"
                />
              )}
            </div>

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="rounded-lg border p-3"
            >
              <option value="">Select Category</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <input
              type="number"
              name="quantity"
              value={form.quantity}
              onChange={handleChange}
              min="1"
              required
              placeholder="Quantity"
              className="rounded-lg border p-3"
            />

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Book Description"
              className="rounded-lg border p-3 md:col-span-2"
              rows="3"
            />

            <div className="flex gap-3 md:col-span-2">

              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
              >
                {editingId !== null ? "Update Book" : "Add Book"}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                className="rounded-lg bg-gray-500 px-6 py-3 text-white"
              >
                Cancel
              </button>

            </div>
          </form>
        </section>
      )}

      {/* Manage Books */}
      <section className="mt-10 rounded-2xl bg-white p-6 shadow ring-1 ring-slate-200">

        <h2 className="mb-6 text-2xl font-bold">
          Manage Books
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead className="bg-slate-100">
              <tr>
                <th className="p-3">Title</th>
                <th className="p-3">Author</th>
                <th className="p-3">ISBN</th>
                <th className="p-3">Quantity</th>
                <th className="p-3">Available</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {books.map((book) => (
                <tr key={book.id} className="border-b">

                  <td className="p-3 font-medium">
                    {book.title}
                  </td>

                  <td className="p-3">{book.author}</td>

                  <td className="p-3">{book.isbn}</td>

                  <td className="p-3">{book.quantity}</td>

                  <td className="p-3">
                    {book.available_quantity}
                  </td>

                  <td className="p-3">
                    <div className="flex gap-2">

                      <button
                        type="button"
                        onClick={() => handleEdit(book)}
                        className="rounded bg-yellow-500 px-3 py-2 text-white"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(book.id)}
                        className="rounded bg-red-600 px-3 py-2 text-white"
                      >
                        Delete
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

              {books.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-6 text-center">
                    No books found.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </section>

    </main>
  );
}
