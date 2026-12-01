const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const path = require("path");
const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

// Import routes
const authRoutes = require("./routes/authRoutes");
const itemRoutes = require("./routes/itemRoutes");
const claimRoutes = require("./routes/claimRoutes");

const app = express();

// Middleware
// Middleware
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));
// Home route


// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Server is running successfully"
    });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Item routes
app.use("/api/items", itemRoutes);

// Claim routes
app.use("/api/claims", claimRoutes);

const PORT = process.env.PORT || 3000;

// Start server
const startServer = async () => {

    if (!process.env.JWT_SECRET) {
        console.error("JWT_SECRET is missing");
        process.exit(1);
    }

    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();