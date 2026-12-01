const express = require("express");

const {
    register,
    login
} = require("../controllers/authController");

const {
    protect
} = require("../middleware/authMiddleware");

const router = express.Router();

// Registration
router.post("/register", register);

// Login
router.post("/login", login);

// Protected user profile
router.get("/me", protect, (req, res) => {
    res.json({
        user: req.user
    });
});

module.exports = router;