const Recommendation = require("../models/Recommendation.model");
const ApiUsage = require("../models/ApiUsage.model");
const catchAsync = require("../utils/catchAsync");
const { parseMoviePrompt } = require("../services/ai.service");
const { tmdbFetch } = require("../services/tmdb.service");
const env = require("../config/env");

const naturalLanguageSearch = catchAsync(async (req, res) => {
  const { prompt } = req.body;
  const intent = await parseMoviePrompt(prompt);

  const tmdbData = await tmdbFetch("/search/movie", {
    query: intent.searchQuery || prompt,
    include_adult: false,
    page: 1
  });

  const recommendations = (tmdbData.results || []).slice(0, 10).map((movie) => ({
    tmdbId: movie.id,
    title: movie.title,
    overview: movie.overview,
    posterPath: movie.poster_path,
    releaseDate: movie.release_date,
    voteAverage: movie.vote_average,
    reason: intent.explanation || `Matched your request: ${prompt}`
  }));

  const savedRecommendation = await Recommendation.create({
    user: req.user._id,
    prompt,
    provider: env.OPENAI_API_KEY || env.GEMINI_API_KEY ? env.AI_PROVIDER : "fallback",
    parsedQuery: intent.searchQuery || prompt,
    genres: intent.genres || [],
    recommendations
  });

  await ApiUsage.create({
    user: req.user._id,
    provider: savedRecommendation.provider,
    endpoint: "naturalLanguageSearch",
    success: true,
    metadata: { prompt }
  });

  res.status(200).json({
    success: true,
    intent,
    recommendations
  });
});

const getMyRecommendations = catchAsync(async (req, res) => {
  const recommendations = await Recommendation.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50);

  res.status(200).json({ success: true, recommendations });
});

module.exports = { naturalLanguageSearch, getMyRecommendations };
