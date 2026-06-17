const User = require("../models/User.model");
const History = require("../models/History.model");
const catchAsync = require("../utils/catchAsync");

const getMe = catchAsync(async (req, res) => {
  res.status(200).json({ success: true, user: req.user });
});

const updateProfile = catchAsync(async (req, res) => {
  const allowedFields = ["name", "avatarUrl"];
  const updates = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true
  });

  res.status(200).json({ success: true, user });
});

const getWatchHistory = catchAsync(async (req, res) => {
  const history = await History.find({ user: req.user._id })
    .sort({ watchedAt: -1 })
    .limit(100);

  res.status(200).json({ success: true, history });
});

const addHistoryItem = catchAsync(async (req, res) => {
  const item = await History.create({
    user: req.user._id,
    ...req.body
  });

  const progress = item.durationSeconds
    ? Math.round((item.progressSeconds / item.durationSeconds) * 100)
    : 0;

  if (!item.completed && progress < 95) {
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { continueWatching: { tmdbId: item.tmdbId } }
    });

    await User.findByIdAndUpdate(req.user._id, {
      $push: {
        continueWatching: {
          tmdbId: item.tmdbId,
          title: item.title,
          posterPath: item.posterPath,
          progressSeconds: item.progressSeconds,
          durationSeconds: item.durationSeconds,
          updatedAt: new Date()
        }
      }
    });
  }

  res.status(201).json({ success: true, history: item });
});

const getSavedMovies = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id).select("savedMovies continueWatching");

  res.status(200).json({
    success: true,
    savedMovies: user.savedMovies,
    continueWatching: user.continueWatching
  });
});

module.exports = {
  getMe,
  updateProfile,
  getWatchHistory,
  addHistoryItem,
  getSavedMovies
};
