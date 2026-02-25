# ✅ Payment Checkout Integration Checklist

## 🎯 Pre-Deployment Steps

### Step 1: Database Migration ⚙️
- [ ] Open command prompt/terminal
- [ ] Navigate to project root: `cd d:\Final_Year_Project\BMS`
- [ ] Run migration:
  ```bash
  mysql -u root -p bookmyshow < snacks-delivery-migration.sql
  ```
- [ ] Verify columns exist:
  ```bash
  mysql -u root -p bookmyshow
  DESC snack_orders;
  # Look for: delivery_timing_preference, delivery_window
  ```

### Step 2: Backend Compilation 🔨
- [ ] Navigate to backend: `cd backend`
- [ ] Clean install:
  ```bash
  mvn clean install
  ```
- [ ] After successful build, start server:
  ```bash
  mvn spring-boot:run
  ```
- [ ] Verify startup at http://localhost:8090

### Step 3: Frontend Update 🎨
- [ ] Navigate to frontend: `cd frontend`
- [ ] (No npm install needed - React files already updated)
- [ ] Start development server:
  ```bash
  npm start
  ```
- [ ] Browser opens at http://localhost:3000

---

## 🧪 Testing Checklist

### Test 1: Booking → Checkout Flow
- [ ] Complete movie booking (select seats, e.g., A1, A2)
- [ ] Select snacks and go to cart
- [ ] Proceed to payment
- [ ] **Verify**: Booking & Delivery Details card appears
- [ ] **Verify**: Seat numbers display: "A1, A2" (or your selected seats)
- [ ] **Verify**: Movie name and theatre shown
- [ ] **Verify**: Show time displayed (e.g., "7:30 PM")

### Test 2: Delivery Timing Selection
- [ ] On payment page, see delivery timing options:
  - [ ] 🎬 Before Movie Starts
  - [ ] 🍿 During Movie Break
  - [ ] 🎞️ After Movie Ends
- [ ] Click each option
- [ ] **Verify**: Expected delivery time window updates
  - Before: ~15 mins before show start
  - During: During interval calculated time
  - After: After movie ends time

### Test 3: Payment with Timing Preference
- [ ] Select delivery timing (e.g., "During Movie Break")
- [ ] Select payment method (card/UPI/wallet)
- [ ] Enter payment details
- [ ] Click "Place Order"
- [ ] **Verify**: Order response includes:
  ```json
  {
    "deliveryTimingPreference": "during-movie",
    "deliveryWindow": "8:15 PM - 8:25 PM"
  }
  ```

### Test 4: Order Confirmation Page
- [ ] After successful payment
- [ ] **Verify**: Shows:
  - [ ] Order confirmed message
  - [ ] Seats number displayed
  - [ ] Delivery timing preference shown
  - [ ] Expected delivery time window
  - [ ] Delivery personnel assignment (when available)

### Test 5: Real-Time Tracking
- [ ] Navigate to order tracking page
- [ ] **Verify**: Displays:
  - [ ] 🪑 Your Seats: A1, A2
  - [ ] 📽️ Delivery Preference: During Movie Break
  - [ ] ⏱️ Expected Time: 8:15 PM - 8:25 PM
  - [ ] Current delivery status

### Test 6: Database Verification
- [ ] Open MySQL:
  ```bash
  mysql -u root -p bookmyshow
  ```
- [ ] Query orders:
  ```sql
  SELECT id, seat_numbers, delivery_timing_preference, delivery_window 
  FROM snack_orders 
  ORDER BY id DESC LIMIT 5;
  ```
- [ ] **Verify**: New fields populated with values

### Test 7: Multi-Seat Test
- [ ] Book with multiple seats (e.g., A1, A2, B5)
- [ ] Go to payment
- [ ] **Verify**: All seats display correctly
- [ ] **Verify**: Order response includes all seats

### Test 8: Different Timing Options
- [ ] Test order with "before-movie" timing
- [ ] Test order with "during-movie" timing
- [ ] Test order with "after-movie" timing
- [ ] **Verify**: Each stored correctly in database

---

## 🐛 Troubleshooting

### Issue: Seats not showing on payment page
**Solution:**
- [ ] Check backend logs for `/delivery/seats/{bookingId}` API errors
- [ ] Verify BookingSeatRepository exists and is working
- [ ] Check if booking exists in database

### Issue: Show time not displaying
**Solution:**
- [ ] Verify `/api/shows/{showId}` API responding correctly
- [ ] Check if show record exists in shows table
- [ ] Check movie duration field is populated

### Issue: Delivery timing field not saving
**Solution:**
- [ ] Verify database migration ran successfully
- [ ] Check `delivery_timing_preference` column exists (run: `DESC snack_orders`)
- [ ] Rebuild backend after migration: `mvn clean install`

### Issue: Time window calculations seem wrong
**Solution:**
- [ ] Check movie duration in shows table
- [ ] Verify interval calculation logic (1st interval at show_duration/2)
- [ ] Confirm show_time is in correct timezone

### Issue: Frontend showing old code
**Solution:**
- [ ] Clear browser cache (Ctrl+Shift+Del)
- [ ] Restart `npm start`
- [ ] Check browser DevTools Network tab

---

## 📋 Files Modified (Reference)

### Backend
- [ ] `backend/src/main/java/com/entity/SnackOrder.java` - Added 2 fields
- [ ] `backend/src/main/java/com/service/SnackOrderService.java` - Updated method
- [ ] `backend/src/main/java/com/controller/SnackOrderController.java` - Extract params
- [ ] `snacks-delivery-migration.sql` - Database schema

### Frontend
- [ ] `frontend/src/components/PaymentCheckout.js` - Major UI update
- [ ] `frontend/src/components/RealTimeDeliveryTracking.js` - Display timing

### Database
- [ ] `snacks-delivery-migration.sql` - Run this first!

---

## 🎓 Key Improvements in Payment Flow

### Before
```
User → Snacks Selection → Cart → Payment
                                  ↓
                          [No seat info]
                          [No timing info]
                          [No seat-specific delivery]
```

### After
```
User → Snacks Selection → Cart → Payment Checkout
                                  ├─ Shows: Seats selected (A1, A2)
                                  ├─ Shows: Movie & Theatre
                                  ├─ Shows: Show Time
                                  ├─ Select: Delivery Timing (Before/During/After)
                                  ├─ Shows: Calculated Delivery Time Window
                                  └─ Places Order with all context
```

---

## ✨ Expected User Experience

### Scenario: Avatar movie, 7:30 PM, Seats A1, A2

**Payment Checkout Page Shows:**
```
═══════════════════════════════════════════════
         🎫 Booking & Delivery Details
═══════════════════════════════════════════════

🎬 Movie: Avatar
🏢 Theatre: PVR Cinema, South Delhi

⏰ Show Time: 7:30 PM

🪑 Your Seats: A1, A2

📦 When Should We Deliver?
   ○ 🎬 Before Movie Starts
     Expected Time: 7:15 PM - 7:25 PM
   
   ◉ 🍿 During Movie Break
     Expected Time: 8:15 PM - 8:25 PM
   
   ○ 🎞️ After Movie Ends
     Expected Time: 9:30 PM - 9:40 PM

═══════════════════════════════════════════════
```

---

## 📊 Expected API Responses

### POST /snacks/order (Request)
```json
{
  "userId": "user123",
  "bookingId": 45,
  "items": [{"snackId": 1, "quantity": 2}],
  "pointsToUse": 100,
  "seatNumbers": "A1, A2",
  "deliveryTiming": "during-movie",
  "deliveryWindow": "8:15 PM - 8:25 PM"
}
```

### POST /snacks/order (Response)
```json
{
  "id": 234,
  "status": "SUCCESS",
  "seatNumbers": "A1, A2",
  "totalAmount": 450,
  "pointsUsed": 100,
  "moneyPaid": 350,
  "deliveryStatus": "PENDING",
  "deliveryTimingPreference": "during-movie",
  "deliveryWindow": "8:15 PM - 8:25 PM",
  "message": "Order placed successfully! Your snacks will be delivered during movie break."
}
```

---

## 🚀 Deployment Success Indicators

✅ All tests passing
✅ Database shows new columns with data
✅ Frontend displays seat numbers on payment page
✅ Delivery timing options selectable
✅ Time windows calculated correctly
✅ Backend stores timing preferences
✅ Tracking page shows timing information
✅ No console errors in browser DevTools
✅ MySQL queries show data persisted correctly

---

## 📞 Quick Command Reference

```bash
# Database
mysql -u root -p bookmyshow < snacks-delivery-migration.sql

# Backend build & run
cd backend
mvn clean install
mvn spring-boot:run

# Frontend run
cd frontend
npm start

# Verify database migration
mysql -u root -p bookmyshow
DESC snack_orders;
SELECT * FROM snack_orders ORDER BY id DESC LIMIT 1;
```

---

**Created**: February 24, 2024  
**Status**: Ready for Deployment  
**ETA**: 30 minutes for full integration

Good luck! 🎉
