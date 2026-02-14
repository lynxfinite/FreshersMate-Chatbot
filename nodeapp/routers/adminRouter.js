const express = require("express");
const router = express.Router();
const {
    getQueries,
    addQuery,
    updateQuery,
    deleteQuery,
    getAdminProfile,
    updateAdminProfile,
} = require("../controllers/adminDashController");
const { verifyToken, authorizeRole } = require("../authUtils");

// All admin routes require authentication and admin role
router.use(verifyToken, authorizeRole("admin"));

// FAQ management routes
router.get("/faqs", getQueries);
router.post("/faqs", addQuery);
router.put("/faqs/:id", updateQuery);
router.delete("/faqs/:id", deleteQuery);

// Admin profile routes
router.get("/profile", getAdminProfile);
router.put("/profile", updateAdminProfile);

module.exports = router;
