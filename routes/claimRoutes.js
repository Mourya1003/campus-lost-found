const express = require("express");

const {
    createClaim,
    getMyClaims,
    getAllClaims,
    updateClaimStatus
} = require("../controllers/claimController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

// Submit a claim
router.post("/", protect, createClaim);

// View personal claims
router.get("/mine", protect, getMyClaims);

// Admin - View all claims
router.get("/", protect, adminOnly, getAllClaims);

// Admin - Approve or reject claims
router.put("/:id/status", protect, adminOnly, updateClaimStatus);

module.exports = router;