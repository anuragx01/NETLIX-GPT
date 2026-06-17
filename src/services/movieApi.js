import { apiRequest } from "./apiClient";

export const getNowPlayingMovies = () => apiRequest("/movies/now-playing");

export const getPopularMovies = () => apiRequest("/movies/popular");

export const getMovieVideos = (movieId) => apiRequest(`/movies/${movieId}/videos`);

export const searchWithAi = (prompt) =>
  apiRequest("/ai/recommend", {
    method: "POST",
    body: JSON.stringify({ prompt }),
  });
