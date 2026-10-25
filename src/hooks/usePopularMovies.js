import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getPopularMovies } from "../services/movieApi";
import { addPopularMovies, setMoviesError } from "../utlis/moviesSlice";

export default function usePopularMovies() {
  const dispatch = useDispatch();
  const popularMovies = useSelector((store) => store.movies?.popularMovies);

  useEffect(() => {
    if (popularMovies) return;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const fetchPopular = async () => {
      try {
        const json = await getPopularMovies(controller.signal);
        dispatch(addPopularMovies(json.results ?? []));
      } catch (e) {
        dispatch(setMoviesError(e?.message ?? "Failed to fetch popular"));
      } finally {
        clearTimeout(timeoutId);
      }
    };

    fetchPopular();

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [dispatch, popularMovies]);
}
