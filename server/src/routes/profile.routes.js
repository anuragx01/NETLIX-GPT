const express = require("express");
const {
  getMe,
  updateProfile,
  getWatchHistory,
  addHistoryItem,
  getSavedMovies
} = require("../controllers/profile.controller");
const { protect } = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const {
  updateProfileRules,
  historyRules
} = require("../validators/profile.validators");

const router = express.Router();

router.use(protect);

router.get("/me", getMe);
router.patch("/me", updateProfileRules, validate, updateProfile);
router.get("/saved", getSavedMovies);
router.get("/history", getWatchHistory);
router.post("/history", historyRules, validate, addHistoryItem);

module.exports = router;
