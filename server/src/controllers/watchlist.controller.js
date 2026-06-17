const Watchlist = require("../models/Watchlist.model");
const catchAsync = require("../utils/catchAsync");

const getWatchlist = catchAsync(async (req, res) => {
  const watchlist = await Watchlist.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, watchlist });
});

const addToWatchlist = catchAsync(async (req, res) => {
  const item = await Watchlist.create({
    user: req.user._id,
    ...req.body
  });

  res.status(201).json({ success: true, item });
});

const removeFromWatchlist = catchAsync(async (req, res) => {
  const item = await Watchlist.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id
  });

  if (!item) {
    return res.status(404).json({ success: false, message: "Watchlist item not found" });
  }

  res.status(200).json({ success: true, message: "Movie removed from watchlist" });
});

const toggleFavorite = catchAsync(async (req, res) => {
  const item = await Watchlist.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!item) {
    return res.status(404).json({ success: false, message: "Watchlist item not found" });
  }

  item.isFavorite = !item.isFavorite;
  await item.save();

  res.status(200).json({ success: true, item });
});

module.exports = {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  toggleFavorite
};
