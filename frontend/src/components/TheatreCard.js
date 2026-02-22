import React from "react";
import ShowtimeButton from "./ShowtimeButton";
function TheatreCard({ group, city, formatShowTime, onBookNow }) {
  return (
    <div className="theatre-row">
      <div className="theatre-info">
        <div>
          <h5>{group.theatre?.name}</h5>
          <p>
            <i className="bi bi-geo-alt"></i> {city}
          </p>
        </div>

        <div className="theatre-tags">
          <span className="tag">
            <i className="bi bi-ticket-perforated"></i> M-Ticket
          </span>
          <span className="tag">
            <i className="bi bi-cup-straw"></i> Food & Beverage
          </span>
        </div>
      </div>

      <div className="time-grid">
        {group.shows.map((show) => (
          <button
            key={show.id}
            className={`time-btn ${show.availableSeats === 0 ? 'sold-out' : ''}`}
            onClick={() => onBookNow(show.id)}
            disabled={show.availableSeats === 0}
          >
            <span>{formatShowTime(show.showTime)}</span>
            <small>
              {show.availableSeats > 0
                ? `${show.availableSeats} seats`
                : 'Sold out'}
            </small>
          </button>
        ))}
      </div>
    </div>
  );
}

export default TheatreCard;
