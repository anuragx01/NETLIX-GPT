const { body, param } = require("express-validator");

const watchlistRules = [
  body("tmdbId").isInt({ min: 1 }).withMessage("TMDB id is required"),
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("mediaType").optional().isIn(["movie", "tv"]).withMessage("Invalid media type"),
  body("isFavorite").optional().isBoolean().withMessage("Favorite must be true or false")
];

const mongoIdParamRules = [
  param("id").isMongoId().withMessage("Invalid watchlist item id")
];

module.exports = { watchlistRules, mongoIdParamRules };
