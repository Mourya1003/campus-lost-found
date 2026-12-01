const mongoose = require("mongoose");
const Item = require("../models/Item");
const Claim = require("../models/Claim");

// Validate item details
const validateItem = (body) => {
    const {
        itemName,
        category,
        description,
        location,
        date,
        type,
        image = ""
    } = body || {};

    const fields = [
        itemName,
        category,
        description,
        location,
        date
    ];

    if (fields.some(value =>
        typeof value !== "string" || !value.trim()
    )) {
        return null;
    }

    if (!["lost", "found"].includes(type)) {
        return null;
    }

    if (isNaN(Date.parse(date))) {
        return null;
    }

    if (typeof image !== "string") {
        return null;
    }

    if (image && !/^https?:\/\//i.test(image)) {
        return null;
    }

    return {
        itemName,
        category,
        description,
        location,
        date,
        type,
        image
    };
};

// CREATE - Report an item
const createItem = async (req, res) => {
    try {
        const data = validateItem(req.body);

        if (!data) {
            return res.status(400).json({
                message: "Enter valid item details"
            });
        }

        const item = await Item.create({
            ...data,
            reportedBy: req.user._id
        });

        res.status(201).json({
            message: "Item reported successfully",
            item
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to report item"
        });
    }
};

// READ - Get all items
// READ - Get all items

const getItems = async (req, res) => {
    try {
        const { search, category, location, type, sort } = req.query;

        const filter = {};

        const escapeRegex = (text) =>
            text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        // Keyword search
        if (typeof search === "string" && search.trim()) {
            const keyword = escapeRegex(search.trim());

            filter.$or = [
                { itemName: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } }
            ];
        }

        // Category filter
        if (typeof category === "string" && category.trim()) {
            filter.category = category.trim();
        }

        // Location filter
        if (typeof location === "string" && location.trim()) {
            filter.location = {
                $regex: escapeRegex(location.trim()),
                $options: "i"
            };
        }

        // Listing type filter
        if (["lost", "found"].includes(type)) {
            filter.type = type;
        }

        // Date sorting
        const sortOrder = sort === "oldest" ? 1 : -1;

        const items = await Item.find(filter)
            .sort({ date: sortOrder, createdAt: -1 });

        res.status(200).json(items);

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve items"
        });
    }
};
// READ - Get personal listings
const getMyItems = async (req, res) => {
    try {
        const items = await Item.find({
            reportedBy: req.user._id
        }).sort({ createdAt: -1 });

        res.json(items);

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve personal items"
        });
    }
};

// READ - Get a single item
const getItemById = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).json({
                message: "Invalid item ID"
            });
        }

        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        res.json(item);

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve item"
        });
    }
};

// UPDATE - Edit item details
const updateItem = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).json({
                message: "Invalid item ID"
            });
        }

        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        // Check ownership or admin permission
        if (
            item.reportedBy.toString() !== req.user._id.toString()
            && req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "You are not allowed to update this item"
            });
        }

        const data = validateItem(req.body);

        if (!data) {
            return res.status(400).json({
                message: "Enter valid item details"
            });
        }

        Object.assign(item, data);

        await item.save();

        res.json({
            message: "Item updated successfully",
            item
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update item"
        });
    }
};

// DELETE - Remove an item
const deleteItem = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).json({
                message: "Invalid item ID"
            });
        }

        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        // Check ownership or admin permission
        if (
            item.reportedBy.toString() !== req.user._id.toString()
            && req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "You are not allowed to delete this item"
            });
        }

        // Prevent deletion of items with existing claims
        const existingClaim = await Claim.exists({
            item: item._id
        });

        if (existingClaim) {
            return res.status(409).json({
                message: "Cannot delete an item with existing claims"
            });
        }

        await item.deleteOne();

        res.json({
            message: "Item deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete item"
        });
    }
};

module.exports = {
    createItem,
    getItems,
    getMyItems,
    getItemById,
    updateItem,
    deleteItem
};