const express = require("express");

const {
    createItem,
    getItems,
    getMyItems,
    getItemById,
    updateItem,
    deleteItem
} = require("../controllers/itemController");

const {
    protect
} = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes
router.get("/", getItems);

// Protected personal listings
router.get("/mine", protect, getMyItems);

// Retrieve a specific item
router.get("/:id", getItemById);

// Protected routes
router.post("/", protect, createItem);

router.put("/:id", protect, updateItem);

router.delete("/:id", protect, deleteItem);

module.exports = router;