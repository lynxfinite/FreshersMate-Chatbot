const express = require("express");
const router = express.Router();
const {
    signup,
    login,
    getProfile,
    updateProfile,
    chatQuery,
} = require("../controllers/userController");
const { verifyToken, authorizeRole } = require("../authUtils");

// Public routes
router.post("/signup", signup);
router.post("/login", login);

// Protected routes (require authentication)
router.get("/profile", verifyToken, getProfile);
router.put("/profile", verifyToken, updateProfile);

// Chatbot route (require authentication)
router.post("/chat", verifyToken, chatQuery);

module.exports = router;
