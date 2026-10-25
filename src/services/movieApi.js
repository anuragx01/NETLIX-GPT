import { apiRequest } from "./apiClient";

export const getNowPlayingMovies = (signal) => apiRequest("/movies/now-playing", { signal });

export const getPopularMovies = (signal) => apiRequest("/movies/popular", { signal });

export const getMovieVideos = (movieId, signal) =>
  apiRequest(`/movies/${encodeURIComponent(movieId)}/videos`, { signal });

export const searchWithAi = (prompt) =>
  apiRequest("/ai/recommend", {
    method: "POST",
    body: JSON.stringify({ prompt }),
  });
