import { useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addTrailerVideo } from "../utlis/moviesSlice";
import { getMovieVideos as fetchMovieVideos } from "../services/movieApi";

const useMovieTrailer = (movieId) => {
  const dispatch = useDispatch();
  const trailerVideo = useSelector((store) => store.movies.trailerVideo);

  const loadMovieVideos = useCallback(async (signal) => {
    if (!movieId) return;

    const json = await fetchMovieVideos(movieId, signal);

    const filterData = json.results.filter((video) => video.type === "Trailer");
    const trailer = filterData.length ? filterData[0] : json.results[0];
    dispatch(addTrailerVideo(trailer));
  }, [movieId, dispatch]);

  useEffect(() => {
    if (!trailerVideo && movieId) {
      const controller = new AbortController();
      loadMovieVideos(controller.signal).catch(() => {});
      return () => controller.abort();
    }
  }, [movieId, trailerVideo, loadMovieVideos]);
};

export default useMovieTrailer;
