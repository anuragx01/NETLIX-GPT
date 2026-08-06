import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { toggleGptSearchView } from "../utlis/gptSlice";
import { IMG_CDN_URL } from "../utlis/constants";
import { searchWithAi } from "../services/movieApi";

const GptSearch = () => {
  const dispatch = useDispatch();
  const [prompt, setPrompt] = useState("");
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    setError("");

    try {
      const data = await searchWithAi(prompt.trim());
      setResults(data.recommendations || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black pt-28 px-8 text-white">
      <div className="max-w-4xl mx-auto bg-black/70 border border-white/10 rounded p-6">
        <h1 className="text-2xl font-bold mb-4">AI Movie Search</h1>

        <div className="flex gap-2">
          <input
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            className="flex-1 p-3 rounded bg-white/10 border border-white/10 outline-none"
            placeholder="Suggest a sci-fi movie like Interstellar"
          />
          <button
            onClick={handleSearch}
            disabled={loading}
            className="px-4 py-3 bg-red-600 rounded hover:bg-red-700 disabled:opacity-60"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </div>

        {error && <p className="mt-3 text-red-400">{error}</p>}

        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {results.map((movie) => (
            <div key={movie.tmdbId} className="bg-white/5 rounded overflow-hidden">
              {movie.posterPath && (
                <img
                  src={`${IMG_CDN_URL}${movie.posterPath}`}
                  alt={movie.title}
                  className="w-full aspect-[2/3] object-cover"
                />
              )}
              <div className="p-3">
                <h2 className="font-semibold text-sm">{movie.title}</h2>
                <p className="text-xs text-white/60 mt-1">{movie.releaseDate}</p>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={() => dispatch(toggleGptSearchView())}
          className="mt-4 text-sm underline text-white/80 hover:text-white"
        >
          Back to Browse
        </button>
      </div>
    </div>
  );
};

export default GptSearch;
