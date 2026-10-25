import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getNowPlayingMovies } from "../services/movieApi";
import { addNowPlayingMovies, setMoviesError } from "../utlis/moviesSlice";

export default function useNowPlayingMovies() {
  const dispatch = useDispatch();
  const nowPlayingMovies = useSelector(
    (store) => store.movies?.nowPlayingMovies
  );

  useEffect(() => {
    if (nowPlayingMovies) return;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const fetchNowPlaying = async () => {
      try {
        const json = await getNowPlayingMovies(controller.signal);
        dispatch(addNowPlayingMovies(json.results ?? []));
      } catch (e) {
        dispatch(setMoviesError(e?.message ?? "Failed to fetch now playing"));
      } finally {
        clearTimeout(timeoutId);
      }
    };

    fetchNowPlaying();

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [dispatch, nowPlayingMovies]);
}
