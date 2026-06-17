const jwt = require("jsonwebtoken");
const User = require("../models/User.model");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const env = require("../config/env");
const {
  signAccessToken,
  signRefreshToken,
  hashToken,
  setRefreshCookie,
  clearRefreshCookie
} = require("../utils/token");

const refreshExpiryDate = () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

const sendAuthResponse = async (user, statusCode, res) => {
  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);

  user.refreshTokens.push({
    tokenHash: hashToken(refreshToken),
    expiresAt: refreshExpiryDate()
  });
  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  setRefreshCookie(res, refreshToken);

  res.status(statusCode).json({
    success: true,
    accessToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl
    }
  });
};

const signup = catchAsync(async (req, res) => {
  const { name, email, password } = req.body;
  const user = await User.create({ name, email, password });

  await sendAuthResponse(user, 201, res);
});

const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password +role");

  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError("Invalid email or password", 401));
  }

  await sendAuthResponse(user, 200, res);
});

const refresh = catchAsync(async (req, res, next) => {
  const token = req.cookies.refreshToken;

  if (!token) {
    return next(new AppError("Refresh token is missing", 401));
  }

  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
  const tokenHash = hashToken(token);
  const user = await User.findById(decoded.userId);

  if (!user) {
    return next(new AppError("User no longer exists", 401));
  }

  const storedToken = user.refreshTokens.find(
    (item) => item.tokenHash === tokenHash && item.expiresAt > new Date()
  );

  if (!storedToken) {
    return next(new AppError("Refresh token is invalid or expired", 401));
  }

  user.refreshTokens = user.refreshTokens.filter(
    (item) => item.tokenHash !== tokenHash && item.expiresAt > new Date()
  );

  await sendAuthResponse(user, 200, res);
});

const logout = catchAsync(async (req, res) => {
  const token = req.cookies.refreshToken;

  if (token) {
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { refreshTokens: { tokenHash: hashToken(token) } }
    });
  }

  clearRefreshCookie(res);
  res.status(200).json({ success: true, message: "Logged out successfully" });
});

module.exports = { signup, login, refresh, logout };
