import React from "react";

const DEFAULT_POSTER =
  "https://via.placeholder.com/300x450?text=No+Image+Available";

const MovieHeader = ({ movie }) => {
  const getPosterUrl = () => {
    if (!movie?.posterUrl || movie.posterUrl.trim() === "") {
      return DEFAULT_POSTER;
    }

    // If already full URL (like TMDB images)
    if (movie.posterUrl.startsWith("http")) {
      return movie.posterUrl;
    }

    // Otherwise assume it's stored like: images/RRR_Poster.jpg
    return `http://localhost:8090/${movie.posterUrl}`;
  };

  const poster = getPosterUrl();

  return (
    <div className="movie-header">
      <img
        src={poster}
        alt={movie?.name}
        style={{
          width: "300px",
          height: "450px",
          objectFit: "cover",
          borderRadius: "8px"
        }}
      />

      <div className="movie-details">
        <h2>{movie?.name}</h2>
        <p><strong>Language:</strong> {movie?.language}</p>
        <p><strong>Genre:</strong> {movie?.genre}</p>
        <p><strong>Duration:</strong> {movie?.duration} mins</p>
      </div>
    </div>
  );
};

export default MovieHeader;