const { body, param } = require("express-validator");

const updateUserStatusRules = [
  param("id").isMongoId().withMessage("Invalid user id"),
  body("isActive").isBoolean().withMessage("isActive must be true or false")
];

module.exports = { updateUserStatusRules };
