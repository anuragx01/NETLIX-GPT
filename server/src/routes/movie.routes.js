const express = require("express");
const {
  getTrending,
  getNowPlaying,
  getPopular,
  getTopRated,
  searchMovies,
  getMovieDetails,
  getMovieVideos
} = require("../controllers/movie.controller");
const validate = require("../middleware/validate.middleware");
const {
  pageRule,
  searchRules,
  tmdbIdRules
} = require("../validators/movie.validators");

const router = express.Router();

router.get("/trending", pageRule, validate, getTrending);
router.get("/now-playing", pageRule, validate, getNowPlaying);
router.get("/popular", pageRule, validate, getPopular);
router.get("/top-rated", pageRule, validate, getTopRated);
router.get("/search", searchRules, validate, searchMovies);
router.get("/:tmdbId/videos", tmdbIdRules, validate, getMovieVideos);
router.get("/:tmdbId", tmdbIdRules, validate, getMovieDetails);

module.exports = router;
