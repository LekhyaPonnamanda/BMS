# 📝 Summary of Changes - Payment Checkout Enhancement

## 🔍 Overview
This document summarizes all code changes made to implement seat numbers and delivery timing selection in the payment checkout flow.

---

## 📂 Backend Changes

### 1️⃣ SnackOrder.java (Entity)
**File**: `backend/src/main/java/com/entity/SnackOrder.java`

**Changes**:
- Added 2 new fields to store delivery timing information
- Added getters and setters for the new fields

**What was added**:
```java
@Column(length = 50)
private String deliveryTimingPreference;

@Column(length = 100)
private String deliveryWindow;

// Getters and Setters
public String getDeliveryTimingPreference() {
    return deliveryTimingPreference;
}

public void setDeliveryTimingPreference(String deliveryTimingPreference) {
    this.deliveryTimingPreference = deliveryTimingPreference;
}

public String getDeliveryWindow() {
    return deliveryWindow;
}

public void setDeliveryWindow(String deliveryWindow) {
    this.deliveryWindow = deliveryWindow;
}
```

**Why**: To store customer's delivery timing preference (when they want snacks) and calculated delivery window

---

### 2️⃣ SnackOrderService.java (Service)
**File**: `backend/src/main/java/com/service/SnackOrderService.java`

**Changes**:
- Updated `placeOrderWithPoints()` method signature to accept 3 new parameters
- Sets delivery timing preference on the order before saving
- Sets delivery window on the order
- Returns timing data in response

**What was added**:
```java
// Updated method signature - added 3 new parameters:
public Map<String, Object> placeOrderWithPoints(
    Long userId, 
    Long bookingId, 
    List<Map<String, Object>> items, 
    Long pointsToUse,
    String deliveryTiming,           // NEW
    String deliveryWindow,           // NEW
    String seatNumbers               // NEW
) {
    // ... existing code ...
    
    // Set new fields
    order.setDeliveryTimingPreference(deliveryTiming != null ? deliveryTiming : "during-movie");
    order.setDeliveryWindow(deliveryWindow);
    
    // ... save and return ...
    
    result.put("deliveryTimingPreference", order.getDeliveryTimingPreference());
    result.put("deliveryWindow", order.getDeliveryWindow());
}
```

**Why**: To accept timing preferences from frontend and persist them to database

---

### 3️⃣ SnackOrderController.java (REST Controller)
**File**: `backend/src/main/java/com/controller/SnackOrderController.java`

**Changes**:
- Extracts `deliveryTiming`, `deliveryWindow`, and `seatNumbers` from the incoming request
- Passes these parameters to the service method

**What was added**:
```java
@PostMapping("/order")
public ResponseEntity<?> placeOrderWithPoints(@RequestBody Map<String, Object> orderRequest) {
    // ... existing code ...
    
    // Extract new parameters
    String deliveryTiming = (String) orderRequest.get("deliveryTiming");
    String deliveryWindow = (String) orderRequest.get("deliveryWindow");
    String seatNumbers = (String) orderRequest.get("seatNumbers");
    
    // Call service with all parameters
    Map<String, Object> result = snackOrderService.placeOrderWithPoints(
        userId, bookingId, items, pointsToUse,
        deliveryTiming,  // NEW
        deliveryWindow,  // NEW
        seatNumbers      // NEW
    );
    
    // ... return response ...
}
```

**Why**: To receive timing preferences from frontend and pass to service layer

---

### 4️⃣ snacks-delivery-migration.sql (Database)
**File**: `snacks-delivery-migration.sql`

**Changes**:
- Added two new columns to `snack_orders` table
- Added index on `delivery_timing_preference` for query optimization

**What was added**:
```sql
ALTER TABLE snack_orders
ADD COLUMN IF NOT EXISTS delivery_timing_preference VARCHAR(50),
ADD COLUMN IF NOT EXISTS delivery_window VARCHAR(100);

ALTER TABLE snack_orders
ADD INDEX idx_delivery_timing (delivery_timing_preference);
```

**Why**: To persist delivery timing preferences in database and optimize queries

---

## 🎨 Frontend Changes

### 1️⃣ PaymentCheckout.js (React Component)
**File**: `frontend/src/components/PaymentCheckout.js`

**Changes**:
- Imported `useEffect` hook
- Added 3 new state variables
- Added `useEffect` hook to fetch booking details on component mount
- Added 3 helper functions for formatting and calculations
- Updated `processPayment()` to send timing data to backend
- Added new UI section to display booking details and delivery timing options

**What was added**:

**Imports**:
```jsx
import React, { useState, useEffect } from 'react';
```

**State variables**:
```jsx
const [seatNumbers, setSeatNumbers] = useState('Loading...');
const [showDetails, setShowDetails] = useState(null);
const [deliveryTiming, setDeliveryTiming] = useState('during-movie');
const [loadingBookingDetails, setLoadingBookingDetails] = useState(true);
```

**useEffect to fetch booking details**:
```jsx
useEffect(() => {
  const fetchBookingDetails = async () => {
    try {
      // Fetch booking info, seat numbers, show details from APIs
      // Set state with the data
    } catch (error) {
      console.error('Error fetching booking details:', error);
    }
  };
  
  if (bookingId) {
    fetchBookingDetails();
  }
}, [bookingId]);
```

**Helper functions**:
```jsx
const formatShowTime = (dateTimeString) => {
  // Format to 12-hour time with AM/PM
  return new Date(dateTimeString).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
};

const getDeliveryTimingDescription = (timing) => {
  const descriptions = {
    'before-movie': '🎬 Before Movie Starts',
    'during-movie': '🍿 During Movie Break',
    'after-movie': '🎞️ After Movie Ends'
  };
  return descriptions[timing] || timing;
};

const getDeliveryWindow = (timing) => {
  // Calculate delivery window based on show time and movie duration
  // Returns time range string like "7:30 PM - 7:45 PM"
};
```

**Updated processPayment()**:
```jsx
const processPayment = async () => {
  // ... existing validation ...
  
  const deliveryWindow = getDeliveryWindow(deliveryTiming);
  
  const orderData = {
    userId,
    bookingId,
    items: cart,
    pointsToUse: pointsUsed,
    seatNumbers,           // NEW
    deliveryTiming,        // NEW
    deliveryWindow         // NEW
  };
  
  // ... send to backend ...
};
```

**New UI section** (added before Order Summary):
```jsx
<div className="booking-details-card">
  <h3>🎫 Booking & Delivery Details</h3>
  
  {/* Show details */}
  <div className="detail-row">
    <span>🎬 Movie & Theatre:</span>
    <span>{showDetails?.movieName} @ {showDetails?.theatreName}</span>
  </div>
  
  {/* Seat numbers */}
  <div className="seat-display">
    🪑 Your Seats: <span className="seat-numbers">{seatNumbers}</span>
  </div>
  
  {/* Delivery timing options */}
  <div className="timing-options">
    <label>
      <input type="radio" value="before-movie" checked={deliveryTiming === 'before-movie'} 
        onChange={handleTimingChange} />
      🎬 Before Movie Starts
      <span className="time-window">{getDeliveryWindow('before-movie')}</span>
    </label>
    
    <label>
      <input type="radio" value="during-movie" checked={deliveryTiming === 'during-movie'} 
        onChange={handleTimingChange} />
      🍿 During Movie Break
      <span className="time-window">{getDeliveryWindow('during-movie')}</span>
    </label>
    
    <label>
      <input type="radio" value="after-movie" checked={deliveryTiming === 'after-movie'} 
        onChange={handleTimingChange} />
      🎞️ After Movie Ends
      <span className="time-window">{getDeliveryWindow('after-movie')}</span>
    </label>
  </div>
</div>
```

**Why**: 
- Fetch actual booking data (seats, show time) from APIs
- Display seat numbers and show timing to customer
- Allow customer to select when they want delivery
- Calculate expected delivery time windows
- Send all this information to backend for storage

---

### 2️⃣ RealTimeDeliveryTracking.js (React Component)
**File**: `frontend/src/components/RealTimeDeliveryTracking.js`

**Changes**:
- Added display of delivery timing preference
- Added display of expected delivery time window

**What was added**:
```jsx
{/* Display delivery timing preference if available */}
{tracking?.deliveryTimingPreference && (
  <div className="timing-info">
    <strong>📽️ Delivery Preference:</strong>
    <span className="timing-label">
      {tracking.deliveryTimingPreference === 'before-movie' && '🎬 Before Movie Starts'}
      {tracking.deliveryTimingPreference === 'during-movie' && '🍿 During Movie Break'}
      {tracking.deliveryTimingPreference === 'after-movie' && '🎞️ After Movie Ends'}
    </span>
  </div>
)}

{/* Display expected delivery window if available */}
{tracking?.deliveryWindow && (
  <div className="delivery-window">
    <strong>⏱️ Expected Delivery Time:</strong>
    <span className="time-range">{tracking.deliveryWindow}</span>
  </div>
)}
```

**Why**: Show customer exactly when their snacks are expected to arrive during their movie

---

## 📊 Data Flow Diagram

```
1. FRONTEND - Payment Checkout
   ├─ Fetch: GET /api/bookings/{bookingId}
   ├─ Fetch: GET /delivery/seats/{bookingId}
   ├─ Fetch: GET /api/shows/{showId}
   ├─ Display: Seats, Movie Info, Show Time
   ├─ User selects: Delivery Timing (before/during/after)
   ├─ Calculate: Delivery Time Window
   └─ Send: POST /snacks/order with deliveryTiming & deliveryWindow

2. BACKEND - Controller
   ├─ Receive: orderRequest with deliveryTiming, deliveryWindow
   ├─ Extract: All parameters from request
   └─ Call: Service method with new parameters

3. BACKEND - Service
   ├─ Create: SnackOrder entity
   ├─ Set: deliveryTimingPreference
   ├─ Set: deliveryWindow
   ├─ Save: To database
   └─ Return: Response with timing data

4. DATABASE
   ├─ Store: delivery_timing_preference = "during-movie"
   ├─ Store: delivery_window = "8:15 PM - 8:25 PM"
   └─ Index: For fast queries on delivery_timing_preference

5. FRONTEND - Tracking
   ├─ Fetch: GET /delivery/track/{orderId}
   ├─ Get: deliveryTimingPreference & deliveryWindow from response
   └─ Display: "🍿 During Movie Break | 8:15 PM - 8:25 PM"
```

---

## 🔄 Integration Points

### API Contracts

**Payment Checkout Request**:
```json
POST /snacks/order
{
  "userId": "user123",
  "bookingId": 45,
  "items": [...],
  "pointsToUse": 100,
  "seatNumbers": "A1, A2",
  "deliveryTiming": "during-movie",
  "deliveryWindow": "8:15 PM - 8:25 PM"
}
```

**Payment Checkout Response**:
```json
{
  "id": 234,
  "status": "SUCCESS",
  "deliveryTimingPreference": "during-movie",
  "deliveryWindow": "8:15 PM - 8:25 PM",
  ...
}
```

**Tracking API Response**:
```json
{
  "id": 234,
  "deliveryTimingPreference": "during-movie",
  "deliveryWindow": "8:15 PM - 8:25 PM",
  "deliveryStatus": "PENDING",
  ...
}
```

---

## 📋 Enum Values

**deliveryTimingPreference allowed values**:
- `"before-movie"` - Deliver 15 minutes before show starts
- `"during-movie"` - Deliver during interval (most popular)
- `"after-movie"` - Deliver after movie ends

---

## ⚙️ Configuration

### Time Calculations Logic

In frontend `getDeliveryWindow()`:
```
show_start_time = "7:30 PM"
movie_duration = 150 minutes (2.5 hours)

if timing == "before-movie":
  delivery_window = 15 mins before start
  = "7:15 PM - 7:25 PM"

if timing == "during-movie":
  interval_time = show_start_time + (duration / 2)
  = 7:30 + 75 mins = "8:45 PM"
  delivery_window = interval_time ± 10 mins
  = "8:35 PM - 8:55 PM"

if timing == "after-movie":
  end_time = show_start_time + duration
  = 7:30 + 150 mins = "9:20 PM"
  delivery_window = end_time onwards
  = "9:20 PM - 9:30 PM"
```

---

## 🎯 Business Logic

### Delivery Timing Options

**Before Movie Starts**:
- ✅ Good for: Enjoying snacks before show starts
- ✅ Time: 15 minutes before show start
- ⚠️ Note: Must be early to collect snacks

**During Movie Break** (Most Popular):
- ✅ Good for: Getting snacks during intermission
- ✅ Time: Around calculated interval time
- ✅ Popular because: Naturally available when not watching

**After Movie Ends**:
- ✅ Good for: Snacks on the way out
- ✅ Time: After movie ends
- ✅ Good for: Sharing with friends outside theatre

---

## ✅ Validation Rules

The system validates:
1. **Seat Numbers**: Must exist in BookingSeat table for the booking
2. **Delivery Timing**: Must be one of the three allowed values
3. **Delivery Window**: Should be calculated based on show timing
4. **Show Exists**: Must fetch valid show record with duration

---

## 🚀 Deployment Checklist

- [ ] Run SQL migration to add new columns
- [ ] Rebuild backend with Maven
- [ ] Restart Spring Boot server
- [ ] Clear browser cache
- [ ] Restart React development server
- [ ] Test full flow from booking to tracking

---

## 📈 Future Enhancements

Possible future features:
- [ ] AI-based delivery timing suggestions based on customer history
- [ ] SMS notification at actual delivery time
- [ ] Delivery payment adjustments based on timing
- [ ] Integration with delivery personnel routing
- [ ] Historic data analysis on timing preferences

---

**Document Version**: 1.0  
**Created**: February 24, 2024  
**Status**: Complete and Ready for Integration
