const AppError = require("../utils/AppError");
const env = require("../config/env");

const tmdbFetch = async (path, params = {}) => {
  if (!env.TMDB_API_KEY) {
    throw new AppError("TMDB_API_KEY is not configured", 500);
  }

  const url = new URL(`${env.TMDB_BASE_URL}${path}`);
  url.searchParams.set("api_key", env.TMDB_API_KEY);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, value);
    }
  });

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    throw new AppError(data.status_message || "TMDB request failed", response.status);
  }

  return data;
};

const discoverMovies = (query, page = 1) =>
  tmdbFetch("/discover/movie", {
    sort_by: "popularity.desc",
    with_keywords: query,
    page
  });

module.exports = { tmdbFetch, discoverMovies };
