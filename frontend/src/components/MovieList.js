import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

const DEFAULT_POSTER =
  "https://assets-in.bmscdn.com/discovery-catalog/events/tr:w-400,h-600,bg-CCCCCC:w-400.0,h-660.0,cm-pad_resize,bg-000000,fo-top:l-image,i-discovery-catalog@@icons@@like_202006280402.png,lx-24,ly-617,w-29,l-end:l-text,ie-MjAuMksrIExpa2Vz,fs-29,co-FFFFFF,ly-612,lx-70,pa-8_0_0_0,l-end/et00424011-jyaeufjuzh-portrait.jpg";

function MovieList() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const city = searchParams.get('city');
  const language = searchParams.get('language');

  const fetchedRef = useRef(false);

  const fetchMovies = useCallback(async () => {
    try {
      setLoading(true);

      const url = language
        ? `http://localhost:8090/api/movies?language=${language}`
        : 'http://localhost:8090/api/movies';

      const response = await axios.get(url);

      setMovies(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load movies. Please try again.');
      console.error('Error fetching movies:', err);
    } finally {
      setLoading(false);
    }
  }, [language]);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    fetchMovies();
  }, [fetchMovies]);

  const handleMovieClick = (movieId) => {
    navigate(`/shows/${movieId}?city=${city}`);
  };

  if (loading) {
    return (
      <div className="main-content">
        <div className="container text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="main-content">
        <div className="container">
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content" style={{ paddingTop: '40px', paddingBottom: '60px' }}>
      <div className="container">

        <div className="d-flex justify-content-between align-items-center mb-5 flex-wrap">
          <div>
            <h2 style={{ color: '#1A1A1A', fontWeight: '700', marginBottom: '8px' }}>
              Movies in {city}
            </h2>
            <p className="text-muted">Discover and book your favorite movies</p>
          </div>

          {language && (
            <span className="badge bg-primary fs-6" style={{ padding: '10px 20px' }}>
              Filter: {language}
            </span>
          )}
        </div>

        {movies.length === 0 ? (
          <div className="alert alert-info">No movies found.</div>
        ) : (
          <div className="row g-4">

            {movies.map((movie) => (
              <div key={movie.id} className="col-lg-3 col-md-4 col-sm-6">

                <div
                  className="card movie-card h-100"
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleMovieClick(movie.id)}
                >

                  {/* Poster */}
                  <img
                    src={movie.posterUrl}
                    alt={movie.name}
                    style={{ height: '280px', width: '100%', objectFit: 'cover' }}
                    onError={(e) => e.target.src = DEFAULT_POSTER}
                  />

                  <div className="card-body">
                    <h5 className="card-title">{movie.name}</h5>

                    <div className="mb-2">
                      <span className="badge bg-secondary me-2">{movie.language}</span>
                      <span className="badge bg-info">{movie.genre}</span>
                    </div>

                    <p className="text-muted">
                      {movie.duration} min
                    </p>
                  </div>

                  <div className="card-footer">
                    <button className="btn btn-primary w-100">
                      View Show Timings
                    </button>
                  </div>

                </div>

              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
}

export default MovieList;

