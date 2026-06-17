const catchAsync = require("../utils/catchAsync");
const { tmdbFetch } = require("../services/tmdb.service");

const getTrending = catchAsync(async (req, res) => {
  const data = await tmdbFetch("/trending/movie/week", { page: req.query.page || 1 });
  res.status(200).json({ success: true, data });
});

const getNowPlaying = catchAsync(async (req, res) => {
  const data = await tmdbFetch("/movie/now_playing", { page: req.query.page || 1 });
  res.status(200).json({ success: true, data });
});

const getPopular = catchAsync(async (req, res) => {
  const data = await tmdbFetch("/movie/popular", { page: req.query.page || 1 });
  res.status(200).json({ success: true, data });
});

const getTopRated = catchAsync(async (req, res) => {
  const data = await tmdbFetch("/movie/top_rated", { page: req.query.page || 1 });
  res.status(200).json({ success: true, data });
});

const searchMovies = catchAsync(async (req, res) => {
  const data = await tmdbFetch("/search/movie", {
    query: req.query.query,
    page: req.query.page || 1,
    include_adult: false
  });
  res.status(200).json({ success: true, data });
});

const getMovieDetails = catchAsync(async (req, res) => {
  const data = await tmdbFetch(`/movie/${req.params.tmdbId}`, {
    append_to_response: "videos,credits,similar,recommendations"
  });
  res.status(200).json({ success: true, data });
});

const getMovieVideos = catchAsync(async (req, res) => {
  const data = await tmdbFetch(`/movie/${req.params.tmdbId}/videos`, {
    language: "en-US"
  });
  res.status(200).json({ success: true, data });
});

module.exports = {
  getTrending,
  getNowPlaying,
  getPopular,
  getTopRated,
  searchMovies,
  getMovieDetails,
  getMovieVideos
};
