import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Home = () => {
    const { isAuthenticated, isAdmin } = useAuth();

    return (
        <div className="home-page">
            <div className="hero-section">
                <div className="hero-content">
                    <h1 className="hero-title">FreshersMate</h1>
                    <p className="hero-subtitle">
                        Your intelligent assistant for all admin-related queries. Chat with our
                        AI assistant to get instant help, guidance, and tips.
                    </p>

                    <div className="hero-cta">
                        {!isAuthenticated ? (
                            <Link to="/login" className="btn btn-start">
                                Start Chatting
                            </Link>
                        ) : isAdmin ? (
                            <Link to="/admin/dashboard" className="btn btn-start">
                                Go to Dashboard
                            </Link>
                        ) : (
                            <Link to="/user/chatbot" className="btn btn-start">
                                Start Chatting
                            </Link>
                        )}
                    </div>
                </div>
                <div className="hero-image">
                    <div className="chatbot-illustration">
                        <div className="chat-bubble-illustration">Hello!</div>
                        <div className="bot-avatar-illustration">🤖</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
