import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import API from "../../apiConfig";

const Settings = () => {
    const { user, updateUser } = useAuth();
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
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await API.get("/admin/profile");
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

    const handleEditToggle = () => {
        setIsEditing(!isEditing);
        setError("");
        setSuccess("");
        setOldPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
    };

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
            const res = await API.put("/admin/profile", { name, email });
            updateUser(res.data.user);
            setSuccess("Profile updated successfully!");
            setIsEditing(false);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update profile.");
        } finally {
            setSaving(false);
        }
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
                    <h2 className="form-title">Admin Settings</h2>

                    {error && <div className="alert alert-error">{error}</div>}
                    {success && <div className="alert alert-success">{success}</div>}

                    {!isEditing ? (
                        <div className="settings-view">
                            <div className="form-group">
                                <label>Full Name</label>
                                <div className="settings-value">{name}</div>
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <div className="settings-value">{email}</div>
                            </div>
                            <div className="form-group">
                                <label>Role</label>
                                <div className="settings-value">{role}</div>
                            </div>
                            <button className="btn btn-primary" onClick={handleEditToggle}>
                                Edit Profile
                            </button>
                        </div>
                    ) : (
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
                                    placeholder=""
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="newPassword">New Password</label>
                                <input
                                    type="password"
                                    id="newPassword"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder=""
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="confirmNewPassword">Confirm New Password</label>
                                <input
                                    type="password"
                                    id="confirmNewPassword"
                                    value={confirmNewPassword}
                                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                                    placeholder=""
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
                                    onClick={handleEditToggle}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Settings;
