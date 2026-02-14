import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../../apiConfig";

const AdminDashboard = () => {
    const [faqs, setFaqs] = useState([]);
    const [filteredFaqs, setFilteredFaqs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    const fetchFAQs = async () => {
        try {
            setLoading(true);
            const res = await API.get("/admin/faqs");
            setFaqs(res.data.faqs);
            setFilteredFaqs(res.data.faqs);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load FAQs.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFAQs();
    }, []);

    useEffect(() => {
        if (searchQuery.trim() === "") {
            setFilteredFaqs(faqs);
        } else {
            const filtered = faqs.filter(
                (faq) =>
                    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
            );
            setFilteredFaqs(filtered);
        }
    }, [searchQuery, faqs]);

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this FAQ?")) return;
        try {
            await API.delete(`/admin/faqs/${id}`);
            setFaqs((prev) => prev.filter((faq) => faq._id !== id));
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete FAQ.");
        }
    };

    return (
        <div className="dashboard-page">
            <div className="dashboard-container">
                <h1 className="dashboard-title">FreshersMate - Admin Dashboard</h1>

                {error && <div className="alert alert-error">{error}</div>}

                <div className="dashboard-toolbar">
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search queries..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <Link to="/admin/add" className="btn btn-add">
                        + Add New Query
                    </Link>
                </div>

                {loading ? (
                    <div className="loading-container">
                        <p>Loading FAQs...</p>
                    </div>
                ) : filteredFaqs.length === 0 ? (
                    <div className="empty-state">
                        <p>No FAQs found. Add your first FAQ!</p>
                        <Link to="/admin/add" className="btn btn-add">
                            + Add New Query
                        </Link>
                    </div>
                ) : (
                    <div className="table-container">
                        <table className="faq-table">
                            <thead>
                                <tr>
                                    <th>Question</th>
                                    <th>Answer</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredFaqs.map((faq) => (
                                    <tr key={faq._id}>
                                        <td className="faq-question-cell">{faq.question}</td>
                                        <td className="faq-answer-cell">{faq.answer}</td>
                                        <td className="faq-actions-cell">
                                            <Link
                                                to={`/admin/edit/${faq._id}`}
                                                className="btn btn-sm btn-edit"
                                            >
                                                Edit
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(faq._id)}
                                                className="btn btn-sm btn-delete"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
