const express = require("express");
const {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  toggleFavorite
} = require("../controllers/watchlist.controller");
const { protect } = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const {
  watchlistRules,
  mongoIdParamRules
} = require("../validators/watchlist.validators");

const router = express.Router();

router.use(protect);

router.get("/", getWatchlist);
router.post("/", watchlistRules, validate, addToWatchlist);
router.delete("/:id", mongoIdParamRules, validate, removeFromWatchlist);
router.patch("/:id/favorite", mongoIdParamRules, validate, toggleFavorite);

module.exports = router;
