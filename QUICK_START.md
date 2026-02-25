# 🚀 Quick Start Guide - Snacks Ordering & Delivery System

## ⚡ 5-Minute Setup

### Step 1: Database Setup (2 minutes)
```bash
# Open MySQL
mysql -u root -p

# Select database
use bookmyshow;

# Run migration script
source /path/to/snacks-delivery-migration.sql;

# Add sample delivery personnel
INSERT INTO delivery_personnel (name, phone_number, theatre_id, is_active) 
VALUES 
('Delivery Agent 1', '9876543210', 1, TRUE),
('Delivery Agent 2', '9876543211', 1, TRUE),
('Delivery Agent 3', '9876543212', 1, TRUE);

# Verify
SELECT * FROM delivery_personnel LIMIT 3;
```

### Step 2: Backend - No Extra Installation Needed ✅
All Java classes already created:
- ✅ `DeliveryStatus.java`
- ✅ `DeliveryPersonnel.java`
- ✅ `DeliveryPersonnelRepository.java`
- ✅ `DeliveryController.java`
- ✅ `AdminDeliveryController.java`
- ✅ Enhanced `SnackOrderService.java`
- ✅ Enhanced `SnackOrder.java`

**Just rebuild and restart**:
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

### Step 3: Frontend - Copy New Components (2 minutes)
Copy these files to your `frontend/src/components/`:
- ✅ `SnacksOrderingWidget.js`
- ✅ `RealTimeDeliveryTracking.js`

Copy to `frontend/src/styles/`:
- ✅ `SnacksOrdering.css`
- ✅ `DeliveryTracking.css`

**No npm install needed** ✅

### Step 4: Integration (1 minute)
Edit `BookingConfirmation.js`:

```jsx
import SnacksOrderingWidget from './SnacksOrderingWidget';
import RealTimeDeliveryTracking from './RealTimeDeliveryTracking';

function BookingConfirmation() {
  const [snackOrderId, setSnackOrderId] = useState(null);

  // ... existing code ...

  return (
    <div>
      {/* Your existing booking confirmation UI */}
      
      {/* ADD THIS SECTION */}
      <div style={{ marginTop: '30px' }}>
        {!snackOrderId ? (
          <SnacksOrderingWidget 
            bookingId={bookingId}
            showId={show.id}
            theatreId={show.theatre.id}
            onOrderPlaced={(orderData) => {
              setSnackOrderId(orderData.id);
              alert('✅ Order placed! Tracking live updates below.');
            }}
          />
        ) : (
          <RealTimeDeliveryTracking orderId={snackOrderId} />
        )}
      </div>
    </div>
  );
}
```

---

## 🧪 Test It Right Now

### Test 1: Create Test Data
```bash
# In MySQL
INSERT INTO snacks (name, description, price, is_available) 
VALUES 
('Popcorn Large', 'Fresh buttered popcorn', 150, TRUE),
('Coke Medium', 'Cold carbonated drink', 150, TRUE),
('Samosa Pack', 'Crispy samosas', 120, TRUE);
```

### Test 2: Place an Order
```bash
curl -X POST http://localhost:8090/snacks/order \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test_user_123",
    "bookingId": 1,
    "items": [{"snackId": 1, "quantity": 2}],
    "pointsToUse": 100
  }'
```

**Expected Response:**
```json
{
  "id": 1,
  "status": "SUCCESS",
  "seatNumbers": "A1, A2",
  "deliveryStatus": "PENDING",
  "totalAmount": 300,
  "pointsUsed": 100,
  "moneyPaid": 200
}
```

### Test 3: Check Real-Time Tracking
```bash
curl http://localhost:8090/delivery/track/1
```

**Expected Response:**
```json
{
  "orderId": 1,
  "seatNumbers": "A1, A2",
  "deliveryStatus": "PENDING",
  "deliveryPersonName": "Delivery Agent 1",
  "deliveryPersonPhone": "9876543210"
}
```

---

## 🎯 API Endpoints Quick Reference

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/snacks/order` | POST | Place snack order |
| `/delivery/track/{orderId}` | GET | Get real-time tracking |
| `/delivery/assign/{orderId}` | POST | Assign delivery person |
| `/delivery/status/{orderId}` | PUT | Update delivery status |
| `/delivery/seats/{bookingId}` | GET | Get seat numbers |
| `/admin/delivery/personnel/{theatreId}` | GET | List delivery personnel |

---

## ❓ Common Issues & Solutions

### Issue 1: "No delivery personnel available"
**Solution**: Add delivery personnel to database
```sql
INSERT INTO delivery_personnel (name, phone_number, theatre_id, is_active) 
VALUES ('Agent Name', '1234567890', 1, TRUE);
```

### Issue 2: "Seats showing as Unknown"
**Solution**: Verify booking_seats table has data
```sql
SELECT * FROM booking_seats WHERE booking_id = 1;
```

### Issue 3: Frontend component not showing
**Solution**: Check CSS is imported
```jsx
import '../styles/SnacksOrdering.css';
import '../styles/DeliveryTracking.css';
```

### Issue 4: Real-time updates not working
**Solution**: Check browser console for errors, verify API is running on port 8090

---

## 🌍 Real Workflow Example

1. **Customer books movie** → Gets seats A1, A2
2. **After booking** → SnacksOrderingWidget appears
3. **Add items** → 2x Popcorn, 1x Coke
4. **Select payment** → 100 points + 200 cash
5. **Click Place Order** → Order created with ID
6. **Automatic assignment** → Delivery person assigned
7. **Real-time tracking** → Shows up instantly
8. **Status flow** → PENDING → ASSIGNED → IN_TRANSIT → DELIVERED

---

## 📱 Component Props Reference

### SnacksOrderingWidget
```jsx
<SnacksOrderingWidget 
  bookingId={456}           // Required: Booking ID
  showId={789}              // Required: Show ID
  theatreId={1}             // Required: Theatre ID
  onOrderPlaced={(order) => {}} // Optional: Callback
/>
```

### RealTimeDeliveryTracking
```jsx
<RealTimeDeliveryTracking 
  orderId={1}               // Required: Snack order ID
  autoRefresh={true}        // Optional: Enable polling (default: true)
/>
```

---

## 📊 Database Verification

```sql
-- Check all tables exist
SHOW TABLES LIKE '%delivery%';
SHOW TABLES LIKE '%snack%';

-- Check delivery_personnel
SELECT COUNT(*) FROM delivery_personnel;

-- Check snack_orders has new columns
DESC snack_orders;

-- Verify sample data
SELECT * FROM delivery_personnel WHERE is_active = TRUE;
```

---

## 🚀 Next Steps

1. ✅ Run database migration
2. ✅ Add delivery personnel
3. ✅ Copy frontend components
4. ✅ Update BookingConfirmation.js
5. ✅ Restart backend & frontend
6. ✅ Test order placement
7. ✅ Test real-time tracking

---

## 🎓 Key Features at a Glance

✨ **Smart Features**:
- Auto-seat mapping from booking
- Real-time delivery tracking (5-sec polling)
- Flexible payment (points + cash mix)
- Delivery person contact info
- ETA tracking
- Order history

⚡ **Performance Optimized**:
- Database indexes on key queries
- Minimal data transfer
- Efficient polling mechanism

🔒 **Production Ready**:
- Input validation
- Error handling
- Transaction support

---

## 📞 Support

Detailed docs: See `SNACKS_DELIVERY_README.md`
Issues checklist: See `INTEGRATION_CHECKLIST.md`

---

**Time to Setup**: ~5 minutes  
**Time to Integrate**: ~5 minutes  
**Total Runtime**: ~10 minutes ⚡

Happy coding! 🚀
