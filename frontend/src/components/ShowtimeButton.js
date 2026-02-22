import React from "react";

function ShowtimeButton({ show, formatTimeOnly, onBookClick, disabled }) {
  return (
    <button
      className={`showtime-btn ${disabled ? "sold-out" : "available"}`}
      disabled={disabled}
      onClick={onBookClick}
    >
      <div className="showtime-time">{formatTimeOnly(show.showTime)}</div>

      <div className="showtime-format">
        <span className="format-badge">{show.format || "2D"}</span>
      </div>

      <div className="showtime-price">₹{show.price}</div>

      <div className="showtime-status">
        {show.availableSeats > 0 ? (
          <span className="status-available">
            <i className="bi bi-check-circle-fill"></i>
            AVAILABLE
          </span>
        ) : (
          <span className="status-soldout">SOLD OUT</span>
        )}
      </div>
    </button>
  );
}

export default ShowtimeButton;
