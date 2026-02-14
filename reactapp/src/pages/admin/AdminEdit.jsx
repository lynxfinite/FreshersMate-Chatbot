import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../apiConfig";

const AdminEdit = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchFAQ = async () => {
            try {
                const res = await API.get("/admin/faqs");
                const faq = res.data.faqs.find((f) => f._id === id);
                if (faq) {
                    setQuestion(faq.question);
                    setAnswer(faq.answer);
                } else {
                    setError("FAQ not found.");
                }
            } catch (err) {
                setError(err.response?.data?.message || "Failed to load FAQ.");
            } finally {
                setLoading(false);
            }
        };

        fetchFAQ();
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!question.trim() || !answer.trim()) {
            setError("Question and answer are required.");
            return;
        }

        setSaving(true);

        try {
            await API.put(`/admin/faqs/${id}`, { question, answer });
            navigate("/admin/dashboard");
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update FAQ.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="form-page dark-bg">
                <div className="loading-container">
                    <p>Loading FAQ...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="form-page dark-bg">
            <div className="form-container">
                <div className="form-card dark-card">
                    <h2 className="form-title">Edit Query</h2>

                    {error && <div className="alert alert-error">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <input
                                type="text"
                                id="question"
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                                placeholder="Enter question"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <textarea
                                id="answer"
                                value={answer}
                                onChange={(e) => setAnswer(e.target.value)}
                                placeholder="Enter answer"
                                rows={4}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-add btn-full"
                            disabled={saving}
                        >
                            {saving ? "Updating..." : "Update Query"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AdminEdit;
