const User = require("../models/User.model");
const Watchlist = require("../models/Watchlist.model");
const History = require("../models/History.model");
const Recommendation = require("../models/Recommendation.model");
const ApiUsage = require("../models/ApiUsage.model");
const catchAsync = require("../utils/catchAsync");

const getUsers = catchAsync(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).limit(200);
  res.status(200).json({ success: true, users });
});

const updateUserStatus = catchAsync(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive: req.body.isActive },
    { new: true, runValidators: true }
  );

  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  res.status(200).json({ success: true, user });
});

const getAnalytics = catchAsync(async (req, res) => {
  const [users, watchlistItems, historyItems, recommendations, apiUsage] =
    await Promise.all([
      User.countDocuments(),
      Watchlist.countDocuments(),
      History.countDocuments(),
      Recommendation.countDocuments(),
      ApiUsage.aggregate([
        {
          $group: {
            _id: "$provider",
            calls: { $sum: 1 },
            costUnits: { $sum: "$costUnits" }
          }
        }
      ])
    ]);

  res.status(200).json({
    success: true,
    analytics: {
      users,
      watchlistItems,
      historyItems,
      recommendations,
      apiUsage
    }
  });
});

const getApiUsage = catchAsync(async (req, res) => {
  const usage = await ApiUsage.find()
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .limit(200);

  res.status(200).json({ success: true, usage });
});

module.exports = {
  getUsers,
  updateUserStatus,
  getAnalytics,
  getApiUsage
};
