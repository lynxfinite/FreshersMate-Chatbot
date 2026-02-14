import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../apiConfig";

const AdminAdd = () => {
    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [errors, setErrors] = useState({});

    const navigate = useNavigate();

    const validateForm = () => {
        const newErrors = {};

        if (!question.trim()) {
            newErrors.question = "Question is required.";
        }

        if (!answer.trim()) {
            newErrors.answer = "Answer is required.";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setErrors({});

        if (!validateForm()) return;

        setLoading(true);

        try {
            await API.post("/admin/faqs", { question, answer });
            navigate("/admin/dashboard");
        } catch (err) {
            setError(err.response?.data?.message || "Failed to add FAQ.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-page dark-bg">
            <div className="form-container">
                <div className="form-card dark-card">
                    <h2 className="form-title">Add New Query</h2>

                    {error && <div className="alert alert-error">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <input
                                type="text"
                                id="question"
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                                placeholder="Enter question"
                                className={errors.question ? "input-error" : ""}
                            />
                            {errors.question && <span className="error-text">{errors.question}</span>}
                        </div>

                        <div className="form-group">
                            <textarea
                                id="answer"
                                value={answer}
                                onChange={(e) => setAnswer(e.target.value)}
                                placeholder="Enter answer"
                                rows={4}
                                className={errors.answer ? "input-error" : ""}
                            />
                            {errors.answer && <span className="error-text">{errors.answer}</span>}
                        </div>

                        <button
                            type="submit"
                            className="btn btn-add btn-full"
                            disabled={loading}
                        >
                            {loading ? "Adding..." : "Add Query"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AdminAdd;
