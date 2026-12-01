const mongoose = require("mongoose");
const Claim = require("../models/Claim");
const Item = require("../models/Item");

const createError = (status, message) => {
    const error = new Error(message);
    error.status = status;
    return error;
};

// Submit a claim
const createClaim = async (req, res) => {
    try {
        const { item, description } = req.body || {};

        if (
            typeof item !== "string" ||
            !mongoose.isObjectIdOrHexString(item) ||
            typeof description !== "string" ||
            !description.trim()
        ) {
            return res.status(400).json({
                message: "Enter valid claim details"
            });
        }

        let claim;

        await mongoose.connection.transaction(async (session) => {

            const existingItem = await Item.findOneAndUpdate(
                { _id: item, status: "open" },
                { $inc: { __v: 1 } },
                { session, new: true, timestamps: false }
            );

            if (!existingItem) {
                throw createError(409, "Item is unavailable or resolved");
            }

            if (
                existingItem.reportedBy.toString() ===
                req.user._id.toString()
            ) {
                throw createError(400, "You cannot claim your own item");
            }

            const existingClaim = await Claim.findOne({
                item,
                claimedBy: req.user._id
            }).session(session);

            if (existingClaim) {
                throw createError(409, "You have already claimed this item");
            }

            const claims = await Claim.create([{
                item,
                claimedBy: req.user._id,
                description: description.trim(),
                status: "pending"
            }], { session });

            claim = claims[0];
        });

        res.status(201).json({
            message: "Claim submitted successfully",
            claim
        });

    } catch (error) {
        res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : "Failed to submit claim"
        });
    }
};

// Retrieve personal claims
const getMyClaims = async (req, res) => {
    try {
        const claims = await Claim.find({
            claimedBy: req.user._id
        })
        .populate("item", "itemName category location type status")
        .sort({ createdAt: -1 });

        res.status(200).json(claims);

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve your claims"
        });
    }
};

// Retrieve all claims for admin
const getAllClaims = async (req, res) => {
    try {
        const claims = await Claim.find()
            .populate("item", "itemName category location type status")
            .populate("claimedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(claims);

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve claims"
        });
    }
};

// Approve or reject a claim
const updateClaimStatus = async (req, res) => {
    try {
        const { status } = req.body || {};

        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                message: "Invalid claim status"
            });
        }

        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).json({
                message: "Invalid claim ID"
            });
        }

        let claim;

        await mongoose.connection.transaction(async (session) => {

            claim = await Claim.findById(
                req.params.id
            ).session(session);

            if (!claim) {
                throw createError(404, "Claim not found");
            }

            if (claim.status !== "pending") {
                throw createError(409, "Claim has already been reviewed");
            }

            if (status === "approved") {

                const item = await Item.findOneAndUpdate(
                    {
                        _id: claim.item,
                        status: "open"
                    },
                    {
                        $set: { status: "resolved" }
                    },
                    { session, new: true }
                );

                if (!item) {
                    throw createError(409, "Item is unavailable or resolved");
                }

                await Claim.updateMany(
                    {
                        item: claim.item,
                        _id: { $ne: claim._id },
                        status: "pending"
                    },
                    {
                        $set: { status: "rejected" }
                    },
                    { session }
                );
            }

            claim.status = status;

            await claim.save({ session });
        });

        res.status(200).json({
            message: `Claim ${status} successfully`,
            claim
        });

    } catch (error) {
        res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : "Failed to update claim status"
        });
    }
};

module.exports = {
    createClaim,
    getMyClaims,
    getAllClaims,
    updateClaimStatus
};