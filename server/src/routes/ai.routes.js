const express = require("express");
const {
  naturalLanguageSearch,
  getMyRecommendations
} = require("../controllers/ai.controller");
const { protect } = require("../middleware/auth.middleware");
const { aiLimiter } = require("../middleware/rateLimit.middleware");
const validate = require("../middleware/validate.middleware");
const { aiPromptRules } = require("../validators/ai.validators");

const router = express.Router();

router.use(protect);

router.post("/recommend", aiLimiter, aiPromptRules, validate, naturalLanguageSearch);
router.get("/recommendations", getMyRecommendations);

module.exports = router;
