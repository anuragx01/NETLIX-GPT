const express = require("express");
const {
  signup,
  login,
  refresh,
  logout
} = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const { authLimiter } = require("../middleware/rateLimit.middleware");
const { signupRules, loginRules } = require("../validators/auth.validators");

const router = express.Router();

router.post("/signup", authLimiter, signupRules, validate, signup);
router.post("/login", authLimiter, loginRules, validate, login);
router.post("/refresh", refresh);
router.post("/logout", protect, logout);

module.exports = router;
