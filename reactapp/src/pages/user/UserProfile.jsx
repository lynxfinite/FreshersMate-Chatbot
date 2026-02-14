import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import API from "../../apiConfig";

const UserProfile = () => {
    const auth = useAuth() || { user: null, updateUser: () => { } };
    const { user, updateUser } = auth;
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("");
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmNewPassword, setConfirmNewPassword] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await API.get("/user/profile");
                const u = res.data.user;
                setName(u.name);
                setEmail(u.email);
                setRole(u.role);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to load profile.");
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleSave = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (newPassword && newPassword !== confirmNewPassword) {
            setError("New passwords do not match.");
            return;
        }

        setSaving(true);

        try {
            const payload = { name, email };
            if (newPassword) {
                payload.oldPassword = oldPassword;
                payload.newPassword = newPassword;
            }
            const res = await API.put("/user/profile", payload);
            updateUser(res.data.user);
            setSuccess("Profile updated successfully!");
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update profile.");
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        if (user) {
            setName(user.name);
            setEmail(user.email);
        }
        setOldPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
        setError("");
        setSuccess("");
    };

    if (loading) {
        return (
            <div className="form-page">
                <div className="loading-container">
                    <p>Loading profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="form-page">
            <div className="form-container">
                <div className="form-card settings-card">
                    <h2 className="form-title">My Profile</h2>

                    {error && <div className="alert alert-error">{error}</div>}
                    {success && <div className="alert alert-success">{success}</div>}

                    <form onSubmit={handleSave}>
                        <div className="form-group">
                            <label htmlFor="name">Full Name</label>
                            <input
                                type="text"
                                id="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="email">Email</label>
                            <input
                                type="email"
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Role</label>
                            <input type="text" value={role} disabled />
                        </div>
                        <div className="form-group">
                            <label htmlFor="oldPassword">Old Password</label>
                            <input
                                type="password"
                                id="oldPassword"
                                value={oldPassword}
                                onChange={(e) => setOldPassword(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="newPassword">New Password</label>
                            <input
                                type="password"
                                id="newPassword"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="confirmNewPassword">Confirm New Password</label>
                            <input
                                type="password"
                                id="confirmNewPassword"
                                value={confirmNewPassword}
                                onChange={(e) => setConfirmNewPassword(e.target.value)}
                            />
                        </div>
                        <div className="form-actions">
                            <button
                                type="submit"
                                className="btn btn-save"
                                disabled={saving}
                            >
                                {saving ? "Saving..." : "Save"}
                            </button>
                            <button
                                type="button"
                                className="btn btn-cancel-red"
                                onClick={handleCancel}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default UserProfile;
