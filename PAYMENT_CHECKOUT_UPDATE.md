# 🎫 Payment Checkout Update - Seat Numbers & Show Timing

## ✅ What's Been Added

A comprehensive payment checkout experience that now includes:

### 1. **Seat Numbers Display**
- Automatic seat retrieval from booking
- Large, highlighted display of seats (e.g., "A1, A2, B5")
- Shown prominently in the checkout page

### 2. **Show Timing Information**
- Movie name and theatre location
- Show start time
- Automatic calculation of intervals based on movie duration

### 3. **Delivery Timing Selection**
Three delivery window options:
- 🎬 **Before Movie Starts** - Get snacks ready before show begins
- 🍿 **During Movie Break** - Most popular! Delivered during interval
- 🎞️ **After Movie Ends** - Delivered when movie finishes

### 4. **Smart Time Window Calculation**
- Automatically calculates exact delivery time windows
- Based on show time + movie duration
- Shows "Expected Delivery Time: 7:30 PM - 7:45 PM"

---

## 📊 Files Modified

### Backend (Java)

#### 1. **SnackOrder.java** (Entity)
```java
@Column(length = 50)
private String deliveryTimingPreference; // before-movie, during-movie, after-movie

@Column(length = 100)
private String deliveryWindow; // e.g., "7:30 PM - 7:45 PM"

// With getters and setters
```

#### 2. **SnackOrderController.java**
- Now extracts `deliveryTiming`, `deliveryWindow`, and `seatNumbers` from request
- Passes these to the service

#### 3. **SnackOrderService.java**
- Updated `placeOrderWithPoints()` method signature to accept:
  - `deliveryTiming` (timing preference)
  - `deliveryWindow` (calculated time range)
  - `seatNumbers` (seat information)
- Saves these fields to the SnackOrder entity
- Returns them in the response

#### 4. **snacks-delivery-migration.sql**
- Added columns:
  - `delivery_timing_preference` (VARCHAR 50)
  - `delivery_window` (VARCHAR 100)
- Added index: `idx_delivery_timing`

### Frontend (React)

#### 1. **PaymentCheckout.js**
```jsx
// New state variables:
const [seatNumbers, setSeatNumbers] = useState('Loading...');
const [showDetails, setShowDetails] = useState(null);
const [deliveryTiming, setDeliveryTiming] = useState('during-movie');
const [loadingBookingDetails, setLoadingBookingDetails] = useState(true);

// New useEffect to fetch booking details
useEffect(() => {
  const fetchBookingDetails = async () => {
    // Fetches booking details, show info, and seat numbers
  }
}, [bookingId]);
```

**New UI Section Added:**
-🎫 Booking & Delivery Details card
- Movie and location display
- Show time display
- Highlighted seat numbers
- Delivery timing selection (3 radio button options)
- Expected delivery time window

#### 2. **RealTimeDeliveryTracking.js**
- Now displays delivery timing preference
- Shows expected delivery time window
- Icons for different delivery options

#### 3. **SnacksOrdering.css** & **DeliveryTracking.css**
- Existing styles work with the new content
- Additional styling for delivery timing options already included

---

## 🚀 How It Works

### Flow Diagram
```
1. User completes movie booking
   ↓ (gets seats A1, A2)
   
2. Payment Checkout loads
   ↓
   
3. Auto-fetch booking details
   ├─ Movie: Avatar
   ├─ Theatre: PVR Cinema
   ├─ Show Time: 7:30 PM (150 mins)
   └─ Seats: A1, A2
   ↓
   
4. User selects delivery timing
   ├─ Option 1: Before Movie (7:15 - 7:30)
   ├─ Option 2: During Break (8:15 - 8:25) 
   └─ Option 3: After Movie (9:30 - 9:45)
   ↓
   
5. Payment processed
   ↓
   
6. Order created with:
   ├─ seat_numbers: "A1, A2"
   ├─ delivery_timing_preference: "during-movie"
   └─ delivery_window: "8:15 PM - 8:25 PM"
   ↓
   
7. Real-Time Tracking shows:
   ├─ 🪑 Your Seats: A1, A2
   ├─ 📽️ Delivery: During Movie Break
   └─ ⏱️ Time: 8:15 PM - 8:25 PM
```

---

## 📝 Example Payment Request

```json
POST /snacks/order
{
  "userId": "user123",
  "bookingId": 456,
  "items": [
    {"snackId": 1, "quantity": 2},
    {"snackId": 3, "quantity": 1}
  ],
  "pointsToUse": 100,
  "seatNumbers": "A1, A2",
  "deliveryTiming": "during-movie",
  "deliveryWindow": "8:15 PM - 8:25 PM"
}
```

---

## 📋 Example Payment Response

```json
{
  "id": 789,
  "status": "SUCCESS",
  "userId": "user123",
  "bookingId": 456,
  "seatNumbers": "A1, A2",
  "totalAmount": 450,
  "pointsUsed": 100,
  "moneyPaid": 350,
  "orderTime": "2024-02-24T19:25:00",
  "deliveryStatus": "PENDING",
  "deliveryTimingPreference": "during-movie",
  "deliveryWindow": "8:15 PM - 8:25 PM",
  "message": "You need to pay Rs. 350; points used partially.",
  "remainingPoints": 150
}
```

---

## 🎯 Payment Checkout UI Changes

### Before
```
Payment Checkout
├─ Order Summary
│  ├─ Snacks Total: ₹450
│  ├─ Points Used: -₹100
│  └─ Amount to Pay: ₹350
└─ Payment Method
```

### After
```
Payment Checkout
├─ 🎫 Booking & Delivery Details (NEW)
│  ├─ Movie & Location: Avatar @ PVR Cinema
│  ├─ Show Time: 7:30 PM
│  ├─ Your Seats: A1, A2 (highlighted)
│  ├─ When Should We Deliver? (NEW)
│  │  ├─ 🎬 Before Movie Starts
│  │  ├─ 🍿 During Movie Break (selected)
│  │  └─ 🎞️ After Movie Ends
│  └─ Expected Delivery Time: 8:15 PM - 8:25 PM (NEW)
├─ Order Summary (existing)
│  ├─ Snacks Total: ₹450
│  ├─ Points Used: -₹100
│  └─ Amount to Pay: ₹350
└─ Payment Method (existing)
```

---

## 🧪 Testing

### Test Scenario 1: Payment with Seat Display
1. Complete movie booking (select seats)
2. Go to snacks checkout
3. Click "Proceed to Payment"
4. **Expected**: Seats displayed prominently, delivery options visible

### Test Scenario 2: Delivery Timing Selection
1. On payment page, see three delivery timing options
2. Select "During Movie Break"
3. **Expected**: Time window updates to show interval time range

### Test Scenario 3: Order Confirmation
1. Complete payment
2. Check order response
3. **Expected**: Response includes `deliveryTimingPreference` and `deliveryWindow`

### Test Scenario 4: Real-Time Tracking
1. After order placed, go to tracking page
2. **Expected**: Displays delivery timing preference and time window

---

## 📊 Database Schema Update

```sql
ALTER TABLE snack_orders
ADD COLUMN delivery_timing_preference VARCHAR(50);
ADD COLUMN delivery_window VARCHAR(100);
ADD INDEX idx_delivery_timing (delivery_timing_preference);
```

**Enum Values for `delivery_timing_preference`:**
- `before-movie`: Delivery before movie starts
- `during-movie`: Delivery during interval break (most popular)
- `after-movie`: Delivery after movie ends

---

## 🔧 Configuration

### Delivery Time Calculations
In `PaymentCheckout.js`:
```javascript
// Before movie: 15 mins before show start
// During movie: ±5-10 mins around calculated interval
// After movie: immediately after movie ends
```

Can be customized based on theatre requirements.

---

## 📞 Key Features Summary

✅ **Automatic Seat Mapping** - No manual entry needed
✅ **Show Timing Integration** - Uses database show_time field
✅ **Smart Time Windows** - Calculates based on movie duration
✅ **User Choice** - Select preferred delivery timing
✅ **Real-Time Display** - Shows in tracking
✅ **Database Persistence** - Stored for reporting & analytics
✅ **Mobile Responsive** - Works on all screen sizes

---

## 🎓 Implementation Details

### Seat Number Flow
```
Booking → BookingSeat table → Backend API → React Component → Payment UI
```

### Show Timing Flow
```
Show table (show_time + movie.duration) → Backend calculates intervals → React displays options → User selects → Stored in order
```

### Delivery Timing Flow
```
User selects option → Frontend calculates time window → Sent to backend → Saved in snack_orders → Displayed in tracking
```

---

## ⚡ Performance Optimization

- **Client-side time calculation**: No backend processing needed for UI
- **Single API call**: Fetches booking & show details in one request
- **Lazy loading**: Shows loading state while fetching
- **Error handling**: Gracefully handles missing data

---

## 🚀 Ready to Deploy!

### Before Running:
1. Update database with migration script
2. Rebuild backend with Maven
3. All React components are already updated

### Build Commands:
```bash
# Backend
cd backend
mvn clean install
mvn spring-boot:run

# Frontend
cd frontend
npm start
```

---

## 📚 Related Documentation

- See `SNACKS_DELIVERY_README.md` for complete system overview
- See `QUICK_START.md` for setup guide
- See `PaymentCheckout.js` for frontend implementation

---

**Status**: ✅ COMPLETE & READY TO USE  
**Last Updated**: February 24, 2024  
**Impact**: Enhanced user experience with seat & timing information during payment
