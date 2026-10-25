import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Header from "./Header";
import useNowPlayingMovies from "../hooks/useNowPlayingMovies";
import MainContainer from "./MainContainer";
import SecondaryContainer from "./SecondaryContainer";
import usePopularMovies from "../hooks/usePopularMovies";
import GptSearch from "./GptSearch";

const Browse = () => {
  const navigate = useNavigate();
  const user = useSelector((store) => store.user.currentUser);
  const authLoading = useSelector((store) => store.user.loading);
  const showGptSearch = useSelector((store) => store.gpt?.showGptSearch);
  const nowPlayingMovies = useSelector(
    (store) => store.movies?.nowPlayingMovies
  );
  const moviesError = useSelector((store) => store.movies?.error);

  useNowPlayingMovies();
  usePopularMovies();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/");
    }
  }, [user, authLoading, navigate]);

  if (authLoading || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <Header />
      {showGptSearch ? (
        <GptSearch />
      ) : moviesError ? (
        <div className="min-h-screen pt-32 px-6 text-center" role="alert">
          <p className="text-red-400 text-lg">Could not load movies</p>
          <p className="text-gray-300 mt-2">{moviesError}</p>
          <p className="text-gray-400 mt-2">
            Check that the API is running and TMDB is configured, then retry.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded bg-red-600 px-5 py-2 font-semibold hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      ) : !nowPlayingMovies ? (
        <div className="pt-32 text-center text-white text-lg">
          Loading movies...
        </div>
      ) : (
        <>
          <MainContainer />
          <SecondaryContainer />
        </>
      )}
    </div>
  );
};
export default Browse;
