const express = require("express");
const {
  getUsers,
  updateUserStatus,
  getAnalytics,
  getApiUsage
} = require("../controllers/admin.controller");
const { protect, restrictTo } = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const { updateUserStatusRules } = require("../validators/admin.validators");

const router = express.Router();

router.use(protect, restrictTo("admin"));

router.get("/users", getUsers);
router.patch("/users/:id/status", updateUserStatusRules, validate, updateUserStatus);
router.get("/analytics", getAnalytics);
router.get("/api-usage", getApiUsage);

module.exports = router;
