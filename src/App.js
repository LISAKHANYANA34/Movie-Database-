import React, { useState, useEffect } from "react";
import axios from "axios";

const API_KEY = process.env.REACT_APP_TMDB_API_KEY;
const API_BASE_URL = "https://api.themoviedb.org/3";

const MovieCard = ({ movie, isFavorite, onToggleFavorite }) => (
  <div key={movie.id} className="bg-gray-800 p-2 rounded flex flex-col">
    <img
      src={
        movie.poster_path
          ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
          : "https://via.placeholder.com/500x750?text=No+Image"
      }
      alt={movie.title}
      className="rounded mb-2"
    />
    <div className="flex flex-col flex-grow">
      <h3 className="font-semibold flex-grow">{movie.title}</h3>
      <p className="text-sm">Rating: {movie.vote_average.toFixed(1)}</p>
    </div>
    <button
      onClick={() => onToggleFavorite(movie)}
      className={`mt-2 w-full px-2 py-1 rounded ${
        isFavorite
          ? "bg-red-600 hover:bg-red-700"
          : "bg-yellow-500 hover:bg-yellow-600"
      }`}
    >
      {isFavorite ? "Remove from Favorites" : "Add to Favorites"}
    </button>
  </div>
);

const App = () => {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load favorites from localStorage on initial render
  useEffect(() => {
    try {
      const saved = localStorage.getItem("favorites");
      if (saved) {
        setFavorites(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to parse favorites from localStorage", e);
      setFavorites([]);
    }
  }, []);

  // Save favorites to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  // Fetch popular movies on initial load
  useEffect(() => {
    const fetchPopular = async () => {
      if (!API_KEY) {
        setError("API key is missing. Please add it to your .env file.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get(
          `${API_BASE_URL}/movie/popular?api_key=${API_KEY}`
        );
        setMovies(response.data.results);
      } catch (err) {
        setError("Failed to fetch popular movies. Please try again later.");
        console.error("Error fetching popular movies:", err);
      }
      setLoading(false);
    };

    fetchPopular();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = async () => {
    if (!query) return;
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(
        `${API_BASE_URL}/search/movie?api_key=${API_KEY}&query=${query}`
      );
      if (response.data.results.length === 0) {
        setError(`No results found for "${query}".`);
      }
      setMovies(response.data.results);
    } catch (error) {
      setError("Error fetching movies. Please try again later.");
      console.error("Error fetching movies:", error);
    }
    setLoading(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      handleSearch();
    }
  };

  const toggleFavorite = (movie) => {
    const isFav = favorites.some((fav) => fav.id === movie.id);
    if (isFav) {
      setFavorites(favorites.filter((fav) => fav.id !== movie.id));
    } else {
      setFavorites([...favorites, movie]);
    }
  };

  if (!API_KEY) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-4 flex items-center justify-center text-center">
        <div className="bg-red-800 border border-red-600 p-6 rounded-lg">
          <h1 className="text-2xl font-bold mb-2">Configuration Error</h1>
          <p>The Movie Database API key is missing.</p>
          <p className="mt-4 text-sm">
            Please create a <code>.env</code> file in the project root and add
            your key:
            <br />
            <code className="bg-gray-700 p-1 rounded mt-2 inline-block">
              REACT_APP_TMDB_API_KEY=your_key_here
            </code>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <h1 className="text-3xl font-bold text-center mb-6">Movie Database</h1>

      <div className="flex justify-center mb-6">
        <input
          type="text"
          placeholder="Search movies..."
          className="p-2 rounded-l-md text-black w-64"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          onClick={handleSearch}
          className="bg-blue-600 px-4 rounded-r-md hover:bg-blue-700 disabled:bg-gray-500"
          disabled={loading}
        >
          Search
        </button>
      </div>

      <h2 className="text-2xl mb-4">
        {query ? `Results for "${query}"` : "Popular Movies"}
      </h2>
      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p className="text-red-400">{error}</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              isFavorite={favorites.some((fav) => fav.id === movie.id)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      )}

      <h2 className="text-2xl mt-8 mb-4">Favorites</h2>
      {favorites.length === 0 ? (
        <p>No favorites yet.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {favorites.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              isFavorite={true}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default App;