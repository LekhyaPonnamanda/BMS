import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

function Home() {
  const navigate = useNavigate();

  const [selectedCity, setSelectedCity] = useState("Hyderabad");
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [movies, setMovies] = useState([]);

  const cities = ["Hyderabad", "Bangalore", "Chennai"];
  const languages = ["Telugu", "Hindi", "English", "Kannada", "Tamil"];

  const DEFAULT_POSTER =
    "https://via.placeholder.com/1200x400?text=MovieMatrix";

  useEffect(() => {
    fetch("http://localhost:8090/api/movies")
      .then((res) => res.json())
      .then((data) => setMovies(data))
      .catch((err) => console.error(err));
  }, []);

  const getPosterUrl = (posterUrl) => {
    if (!posterUrl || posterUrl.trim() === "") return DEFAULT_POSTER;
    if (posterUrl.startsWith("http")) return posterUrl;
    return `http://localhost:8090/${posterUrl}`;
  };

  const handleSearch = useCallback(() => {
    const params = new URLSearchParams();
    params.set("city", selectedCity);
    if (selectedLanguage) params.set("language", selectedLanguage);
    navigate(`/movies?${params.toString()}`);
  }, [selectedCity, selectedLanguage, navigate]);

  return (
    <div style={{ backgroundColor: "#f5f5f5" }}>

      {/* 🎬 WORKING AUTO CAROUSEL */}
      {movies.length > 0 && (
        <div
          id="movieBannerCarousel"
          className="carousel slide container mt-4"
          data-bs-ride="carousel"
          data-bs-interval="3000"
        >

          {/* Indicators */}
          <div className="carousel-indicators">
            {movies.slice(0, 3).map((_, index) => (
              <button
                key={index}
                type="button"
                data-bs-target="#movieBannerCarousel"
                data-bs-slide-to={index}
                className={index === 0 ? "active" : ""}
              ></button>
            ))}
          </div>

          <div className="carousel-inner rounded-4 shadow-sm">

            {movies.slice(0, 3).map((movie, index) => (
              <div
                key={movie.id}
                className={`carousel-item ${index === 0 ? "active" : ""}`}
              >
                <img
                  src={getPosterUrl(movie.posterUrl)}
                  className="d-block w-100"
                  alt={movie.name}
                  style={{
                    height: "400px",
                    objectFit: "cover",
                    cursor: "pointer"
                  }}
                  onClick={() => navigate(`/movie/${movie.id}`)}
                />
              </div>
            ))}

          </div>

          {/* Previous Button */}
          <button
            className="carousel-control-prev"
            type="button"
            data-bs-target="#movieBannerCarousel"
            data-bs-slide="prev"
          >
            <span className="carousel-control-prev-icon bg-dark rounded-circle p-3"></span>
          </button>

          {/* Next Button */}
          <button
            className="carousel-control-next"
            type="button"
            data-bs-target="#movieBannerCarousel"
            data-bs-slide="next"
          >
            <span className="carousel-control-next-icon bg-dark rounded-circle p-3"></span>
          </button>
        </div>
      )}

      {/* 🔍 SEARCH SECTION */}
      <div className="container mt-5 mb-5">
        <div className="p-4 shadow-sm bg-white rounded-4">
          <div className="row g-3 align-items-end">

            <div className="col-md-4">
              <label className="fw-bold">City</label>
              <select
                className="form-select"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
              >
                {cities.map((city) => (
                  <option key={city}>{city}</option>
                ))}
              </select>
            </div>

            <div className="col-md-4">
              <label className="fw-bold">Language</label>
              <select
                className="form-select"
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
              >
                <option value="">All Languages</option>
                {languages.map((lang) => (
                  <option key={lang}>{lang}</option>
                ))}
              </select>
            </div>

            <div className="col-md-4">
              <button
                className="btn btn-danger w-100"
                onClick={handleSearch}
              >
                Search Movies
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* 🎥 MOVIE SCROLL SECTION */}
      <div className="container mb-5">
        <h4 className="fw-bold mb-3">Now Showing</h4>

        <div
          style={{
            display: "flex",
            overflowX: "auto",
            gap: "20px",
            paddingBottom: "10px"
          }}
        >
          {movies.map((movie) => (
            <div
              key={movie.id}
              style={{
                minWidth: "180px",
                cursor: "pointer",
                transition: "transform 0.3s"
              }}
              onClick={() => navigate(`/movie/${movie.id}`)}
              onMouseEnter={(e) =>
                (e.currentTarget.style.transform = "scale(1.05)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.transform = "scale(1)")
              }
            >
              <img
                src={getPosterUrl(movie.posterUrl)}
                alt={movie.name}
                style={{
                  width: "180px",
                  height: "260px",
                  borderRadius: "10px",
                  objectFit: "cover"
                }}
              />
              <h6 className="mt-2">{movie.name}</h6>
              <small className="text-muted">{movie.language}</small>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

export default Home;