import React from "react";
import LogoutModal from "./LogoutModal";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
    const { user, isAuthenticated, isAdmin, logout } = useAuth();
    const navigate = useNavigate();

    const [showLogoutModal, setShowLogoutModal] = React.useState(false);

    const handleLogoutClick = () => {
        setShowLogoutModal(true);
    };

    const handleConfirmLogout = () => {
        logout();
        navigate("/");
        setShowLogoutModal(false);
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-brand">
                    FreshersMate
                </Link>

                <div className="navbar-links">
                    <Link to="/" className="nav-link">Home</Link>

                    {isAuthenticated && isAdmin && (
                        <>
                            <Link to="/admin/dashboard" className="nav-link">Dashboard</Link>
                            <Link to="/user/chatbot" className="nav-link">Chatbot</Link>
                            <Link to="/admin/profile" className="nav-link">Profile</Link>
                        </>
                    )}

                    {isAuthenticated && !isAdmin && (
                        <>
                            <Link to="/user/chatbot" className="nav-link">Chatbot</Link>
                            <Link to="/user/profile" className="nav-link">Profile</Link>
                        </>
                    )}

                    {isAuthenticated ? (
                        <button onClick={handleLogoutClick} className="btn btn-logout">
                            Logout
                        </button>
                    ) : (
                        <>
                            <Link to="/login" className="nav-link">Login</Link>
                            <Link to="/signup" className="nav-link">Signup</Link>
                        </>
                    )}
                </div>
            </div>

            <LogoutModal
                isOpen={showLogoutModal}
                onClose={() => setShowLogoutModal(false)}
                onConfirm={handleConfirmLogout}
            />
        </nav>
    );
};

export default Navbar;
