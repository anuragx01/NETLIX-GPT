const { query, param } = require("express-validator");

const pageRule = [
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive number")
];

const searchRules = [
  query("query").trim().notEmpty().withMessage("Search query is required"),
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive number")
];

const tmdbIdRules = [
  param("tmdbId").isInt({ min: 1 }).withMessage("TMDB id must be a positive number")
];

module.exports = { pageRule, searchRules, tmdbIdRules };
