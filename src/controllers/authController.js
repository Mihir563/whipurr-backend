const User = require("../models/User");
const authService = require("../services/authService");

async function register(req, res) {
  const { username, email, password } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await authService.hashPassword(password);
    const newUser = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    const token = authService.signAccessToken({ userId: newUser._id });
    const refreshToken = authService.signRefreshToken({ userId: newUser._id });

    res.status(201).json({
      message: "User registered successfully",
      refreshToken,
      token,
      userId: newUser._id,
      userDetails: { username: newUser.username, email: newUser.email },
    });
  } catch (error) {
    console.error("Error registering user:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}

async function login(req, res) {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user)
      return res
        .status(400)
        .json({
          message: `No user account found linked with email ${email}, please signup before logging in`,
        });

    const isValid = await authService.comparePassword(password, user.password);
    if (!isValid) return res.status(400).json({ message: "Invalid password" });

    const token = authService.signAccessToken({ userId: user._id });
    const refreshToken = authService.signRefreshToken({ userId: user._id });
    res
      .status(200)
      .json({ refreshToken, token, userId: user._id, username: user.username });
  } catch (error) {
    res.status(500).json({ message: "Error Singing in", error: error.message });
  }
}

async function refresh(req, res) {
  const { refreshToken } = req.body || {};
  if (!refreshToken)
    return res.status(400).json({ message: "refreshToken is required" });
  try {
    const payload = authService.verifyToken(refreshToken);
    const token = authService.signAccessToken({ userId: payload.userId });
    return res.status(200).json({ token });
  } catch (error) {
    const code =
      error &&
      (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError")
        ? 401
        : 500;
    return res
      .status(code)
      .json({
        message: "Invalid or expired refresh token",
        error: error.message,
      });
  }
}

module.exports = { register, login, refresh };
