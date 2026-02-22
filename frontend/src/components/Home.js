import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

function Home() {
  const navigate = useNavigate();

  const [selectedCity, setSelectedCity] = useState('Hyderabad');
  const [selectedLanguage, setSelectedLanguage] = useState('');

  const cities = ['Hyderabad', 'Bangalore', 'Chennai'];
  const languages = ['Telugu', 'Hindi', 'English', 'Kannada', 'Tamil'];

  const handleSearch = useCallback(() => {
    const city = selectedCity.trim();
    const language = selectedLanguage.trim();

    if (!city) return;

    const params = new URLSearchParams();
    params.set('city', city);

    if (language) {
      params.set('language', language);
    }

    navigate(`/movies?${params.toString()}`);
  }, [selectedCity, selectedLanguage, navigate]);

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div>
      {/* Hero */}
      <div className="hero-section">
        <div className="container text-center">
          <h1 className="hero-title">Book Your Movie Tickets</h1>
          <p className="hero-subtitle">
            Choose your city and discover movies near you
          </p>
        </div>
      </div>

      {/* Selector Card */}
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8 col-md-10">
            <div className="city-selector-card">

              <div className="text-center mb-4">
                <h2>Where are you watching?</h2>
                <p className="text-muted">Select your city</p>
              </div>

              <div className="row g-3">

                <div className="col-md-6">
                  <label className="form-label fw-bold">
                    <i className="bi bi-geo-alt-fill me-2"></i>
                    City
                  </label>

                  <select
                    className="form-select form-select-lg"
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    onKeyDown={handleKeyPress}
                  >
                    {cities.map(city => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-bold">
                    <i className="bi bi-translate me-2"></i>
                    Language
                  </label>

                  <select
                    className="form-select form-select-lg"
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    onKeyDown={handleKeyPress}
                  >
                    <option value="">All Languages</option>
                    {languages.map(lang => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </div>

              </div>

              <div className="d-grid mt-4">
                <button
                  className="btn btn-primary btn-lg"
                  onClick={handleSearch}
                >
                  <i className="bi bi-search me-2"></i>
                  Search Movies
                </button>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;