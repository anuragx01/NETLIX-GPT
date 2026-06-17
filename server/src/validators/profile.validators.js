const { body } = require("express-validator");

const updateProfileRules = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),
  body("avatarUrl").optional().isURL().withMessage("Avatar must be a valid URL")
];

const historyRules = [
  body("tmdbId").isInt({ min: 1 }).withMessage("TMDB id is required"),
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("mediaType").optional().isIn(["movie", "tv"]).withMessage("Invalid media type"),
  body("progressSeconds").optional().isInt({ min: 0 }).withMessage("Progress must be positive"),
  body("durationSeconds").optional().isInt({ min: 0 }).withMessage("Duration must be positive"),
  body("completed").optional().isBoolean().withMessage("Completed must be true or false")
];

module.exports = { updateProfileRules, historyRules };
