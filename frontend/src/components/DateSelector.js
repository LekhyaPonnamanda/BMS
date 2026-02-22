import React from 'react';

function DateSelector({ dateOptions, selectedDate, onDateChange, formatDateChip }) {
  if (!dateOptions || dateOptions.length === 0) {
    return null;
  }

  return (
    <div className="date-strip">
      {dateOptions.map((dateKey) => {
        const chip = formatDateChip(dateKey);

        return (
          <button
            key={dateKey}
            className={`date-pill ${selectedDate === dateKey ? 'active' : ''}`}
            onClick={() => onDateChange(dateKey)}
          >
            <span>{chip.day}</span>
            <strong>{chip.date}</strong>
          </button>
        );
      })}
    </div>
  );
}

export default DateSelector;
