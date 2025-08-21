const jwt = require("jsonwebtoken");
const express = require("express");
const router = express.Router();

// Stateless refresh: verify refreshToken (7d token) and issue new access token (24h)
router.post("/refreshtoken", async (req, res) => {
    const { refreshToken } = req.body || {};
    if (!refreshToken) {
        return res.status(400).json({ message: "refreshToken is required" });
    }
    try {
        const payload = jwt.verify(refreshToken, process.env.JWT_SECRET);
        const token = jwt.sign({ userId: payload.userId }, process.env.JWT_SECRET, { expiresIn: "24h" });
        return res.status(200).json({ token });
    } catch (error) {
        const code = error && (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') ? 401 : 500;
        return res.status(code).json({ message: "Invalid or expired refresh token", error: error.message });
    }
});

module.exports = router;
