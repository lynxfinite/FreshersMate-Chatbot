import React from 'react';

const LogoutModal = ({ isOpen, onClose, onConfirm }) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content">

                <h3 className="modal-title">Confirm Logout</h3>
                <p className="modal-message">Are you sure you want to log out of your account?</p>
                <div className="modal-actions">
                    <button onClick={onClose} className="btn btn-cancel">
                        Cancel
                    </button>
                    <button onClick={onConfirm} className="btn btn-logout-confirm">
                        Yes, Logout
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LogoutModal;
