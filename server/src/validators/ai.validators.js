const { body } = require("express-validator");

const aiPromptRules = [
  body("prompt")
    .trim()
    .isLength({ min: 3, max: 500 })
    .withMessage("Prompt must be between 3 and 500 characters")
];

module.exports = { aiPromptRules };
