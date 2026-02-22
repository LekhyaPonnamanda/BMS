import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import MovieHeader from "./MovieHeader";
import DateSelector from "./DateSelector";
import TheatreCard from "./TheatreCard";
import "./ShowTimings.css";

function ShowTimings() {
  const { movieId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const city = searchParams.get("city");

  const [shows, setShows] = useState([]);
  const [movie, setMovie] = useState(null);
  const [selectedDateKey, setSelectedDateKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchedRef = useRef(false);

  /* ================= FETCH DATA ================= */

  const fetchMovie = useCallback(async () => {
    try {
      const res = await axios.get(`http://localhost:8090/api/movies/${movieId}`);
      setMovie(res.data);
    } catch (err) {
      console.error("Error fetching movie:", err);
    }
  }, [movieId]);

  const fetchShows = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:8090/api/shows?movieId=${movieId}&city=${city}`
      );
      setShows(res.data);
      setError(null);
    } catch (err) {
      setError("Failed to load show timings.");
    } finally {
      setLoading(false);
    }
  }, [movieId, city]);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    fetchMovie();
    fetchShows();
  }, [fetchMovie, fetchShows]);

  /* ================= DATE LOGIC ================= */

  const getDateKey = (dateStr) =>
    new Date(dateStr).toISOString().split("T")[0];

  const formatDateChip = (dateKey) => {
    const d = new Date(dateKey);
    return {
      day: d.toLocaleDateString("en-IN", { weekday: "short" }),
      date: d.getDate()
    };
  };

  const formatTimeOnly = (dateStr) =>
    new Date(dateStr).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });

  const dateKeys = useMemo(() => {
    return [...new Set(shows.map(s => getDateKey(s.showTime)))].sort();
  }, [shows]);

  useEffect(() => {
    if (!selectedDateKey && dateKeys.length > 0) {
      setSelectedDateKey(dateKeys[0]);
    }
  }, [dateKeys, selectedDateKey]);

  const filteredShows = useMemo(() => {
    if (!selectedDateKey) return shows;
    return shows.filter(s => getDateKey(s.showTime) === selectedDateKey);
  }, [shows, selectedDateKey]);

  /* ================= GROUP BY THEATRE ================= */

  const theatreGroups = useMemo(() => {
    const grouped = filteredShows.reduce((acc, show) => {
      const id = show.theatre?.id;
      if (!acc[id]) {
        acc[id] = {
          theatre: show.theatre,
          shows: []
        };
      }
      acc[id].shows.push(show);
      return acc;
    }, {});
    return Object.values(grouped);
  }, [filteredShows]);

  /* ================= NAVIGATION ================= */

  const handleBookNow = (showId) => {
    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: { pathname: `/booking/${showId}` } }
      });
      return;
    }
    navigate(`/booking/${showId}`);
  };

  /* ================= RENDER ================= */

  if (loading) {
    return (
      <div className="main-content">
        <div className="container text-center">
          <div className="spinner-border text-danger" role="status"></div>
          <p className="mt-3 text-muted">Loading show timings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="main-content">
        <div className="container">
          <div className="alert alert-danger">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="showtimes-page">
      <div className="container">

        <MovieHeader movie={movie} city={city} />

        {dateKeys.length > 0 && (
          <DateSelector
            dateOptions={dateKeys}
            selectedDate={selectedDateKey}
            onDateChange={setSelectedDateKey}
            formatDateChip={formatDateChip}
          />
        )}

        {theatreGroups.length === 0 && (
          <div className="alert alert-info mt-4">
            No shows available for this date in {city}.
          </div>
        )}

        {theatreGroups.length > 0 && (
          <div className="theatres-section">
            <h6 className="mb-4">Select Theatre</h6>

            {theatreGroups.map(group => (
              <TheatreCard
                key={group.theatre.id}
                group={group}
                city={city}
                formatShowTime={formatTimeOnly}
                onBookNow={handleBookNow}
              />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default ShowTimings;