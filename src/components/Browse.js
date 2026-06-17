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
    <div>
      <Header />
      {showGptSearch ? (
        <GptSearch />
      ) : moviesError ? (
        <div className="pt-32 px-6 text-center">
          <p className="text-red-400 text-lg">{moviesError}</p>
          <p className="text-gray-400 mt-2">
            Check your internet connection or try again later.
          </p>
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
