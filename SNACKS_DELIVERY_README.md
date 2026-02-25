# 🍿 BookMyShow Snacks Ordering & Real-Time Delivery System

Complete implementation of snacks ordering during movie bookings with real-time delivery tracking, rewards integration, and flexible payment options.

## 📋 Table of Contents
- [Features](#features)
- [System Architecture](#system-architecture)
- [Database Schema](#database-schema)
- [Backend APIs](#backend-apis)
- [Frontend Components](#frontend-components)
- [Setup Instructions](#setup-instructions)
- [Integration Guide](#integration-guide)
- [Real-World Workflow](#real-world-workflow)

---

## 🎯 Features

### Customer Features
- ✅ **Browse Snacks Menu** - View available snacks with prices
- 💰 **Flexible Payment** - Pay using:
  - Rewards points (completely, partially, or not at all)
  - Direct cash payment
  - Combination of both
- 🎟️ **Automatic Seat Mapping** - Orders linked to booked seats
- ⏱️ **Real-Time Delivery Tracking** - Live status updates
- 📱 **Delivery Personnel Contact** - Direct phone contact available
- 🏆 **Rewards Integration** - Earn and use points for discounts

### Delivery Person Features
- 📋 **Order Queue** - View assigned pending deliveries
- 🗺️ **Seat Location** - Know exact seat numbers to deliver to
- ✅ **Status Updates** - Mark deliveries as in-transit/completed
- 📊 **Performance Tracking** - Track delivery metrics

### Admin Features
- 👥 **Delivery Personnel Management** - Add/remove delivery staff
- 📈 **Analytics** - View sales, revenue, and delivery metrics
- ⚙️ **Configuration** - Set delivery times, fees, etc.

---

## 🏗️ System Architecture

### Backend Structure
```
Backend (Spring Boot)
├── Entity Models
│   ├── SnackOrder (Enhanced with delivery fields)
│   ├── DeliveryPersonnel
│   └── DeliveryStatus (Enum)
├── Controllers
│   ├── SnackOrderController
│   ├── DeliveryController
│   └── SnackRewardController
├── Services
│   ├── SnackOrderService (Enhanced)
│   ├── BookingService
│   └── SnackRewardService
└── Repositories
    ├── SnackOrderRepository (Enhanced)
    ├── DeliveryPersonnelRepository
    └── BookingSeatRepository
```

### Frontend Structure
```
Frontend (React)
├── Components
│   ├── SnacksOrderingWidget.js (Snacks selection & cart)
│   ├── RealTimeDeliveryTracking.js (Live tracking)
│   ├── BookingConfirmation.js (Integration point)
│   └── OrderTracking.js (Enhanced)
├── Styles
│   ├── SnacksOrdering.css
│   └── DeliveryTracking.css
└── Context
    └── (Uses existing AuthContext for user info)
```

---

## 🗄️ Database Schema

### New Tables & Modifications

#### 1. DELIVERY_PERSONNEL Table
```sql
CREATE TABLE delivery_personnel (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(10) NOT NULL UNIQUE,
    theatre_id BIGINT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (theatre_id) REFERENCES theatres(id)
);
```

#### 2. Enhanced SNACK_ORDERS Table
```sql
-- New columns added to existing table:
ALTER TABLE snack_orders ADD COLUMN show_id BIGINT;
ALTER TABLE snack_orders ADD COLUMN seat_numbers VARCHAR(500);
ALTER TABLE snack_orders ADD COLUMN delivery_status VARCHAR(20) DEFAULT 'PENDING';
ALTER TABLE snack_orders ADD COLUMN delivery_personnel_id BIGINT;
ALTER TABLE snack_orders ADD COLUMN estimated_delivery_time DATETIME;
ALTER TABLE snack_orders ADD COLUMN actual_delivery_time DATETIME;
ALTER TABLE snack_orders ADD COLUMN delivery_notes VARCHAR(500);
```

#### 3. Delivery Status Values
- **PENDING**: Order placed, waiting for assignment
- **ASSIGNED**: Delivery personnel assigned
- **IN_TRANSIT**: On the way to seat
- **DELIVERED**: Successfully delivered
- **CANCELLED**: Order cancelled
- **FAILED**: Delivery failed

---

## 🔌 Backend APIs

### Snack Order Management

#### Place Snack Order
```
POST /snacks/order
Content-Type: application/json

{
  "userId": "user123",
  "bookingId": 456,
  "items": [
    {"snackId": 1, "quantity": 2},
    {"snackId": 3, "quantity": 1}
  ],
  "pointsToUse": 100
}

Response:
{
  "id": 789,
  "status": "SUCCESS",
  "seatNumbers": "A1, A2",
  "deliveryStatus": "PENDING",
  "totalAmount": 450,
  "pointsUsed": 100,
  "moneyPaid": 350,
  "message": "You need to pay Rs. 350; points used partially."
}
```

### Delivery Management

#### Assign Delivery Personnel
```
POST /delivery/assign/{orderId}

Response:
{
  "status": "SUCCESS",
  "deliveryPersonId": 12,
  "deliveryPersonName": "Rajesh Kumar",
  "deliveryPersonPhone": "9876543210"
}
```

#### Get Seat Numbers
```
GET /delivery/seats/{bookingId}

Response:
{
  "bookingId": 456,
  "seatNumbers": "A1, A2, B5"
}
```

#### Update Delivery Status
```
PUT /delivery/status/{orderId}?status=IN_TRANSIT

Response:
{
  "status": "SUCCESS",
  "deliveryStatus": "IN_TRANSIT",
  "message": "Delivery status updated to On the way to your seat"
}
```

#### Track Order (Real-Time)
```
GET /delivery/track/{orderId}

Response:
{
  "orderId": 789,
  "userId": "user123",
  "seatNumbers": "A1, A2",
  "deliveryStatus": "IN_TRANSIT",
  "deliveryStatusDescription": "On the way to your seat",
  "movieName": "Avatar",
  "theatreName": "PVR Cinema",
  "deliveryPersonName": "Rajesh Kumar",
  "deliveryPersonPhone": "9876543210",
  "showTime": "2024-02-24T19:30:00",
  "totalAmount": 450,
  "pointsUsed": 100,
  "moneyPaid": 350,
  "orderTime": "2024-02-24T19:25:00",
  "estimatedDeliveryTime": "2024-02-24T19:35:00",
  "items": [
    {"snackName": "Popcorn Large", "quantity": 2, "price": 150},
    {"snackName": "Coke Medium", "quantity": 1, "price": 150}
  ]
}
```

#### Get Available Personnel
```
GET /delivery/available/{theatreId}

Response:
{
  "theatreId": 1,
  "availablePersonnel": 5
}
```

---

## 🎨 Frontend Components

### 1. SnacksOrderingWidget
**Purpose**: Main snacks ordering UI
**Props**:
- `bookingId`: Booking ID
- `showId`: Show ID
- `theatreId`: Theatre ID
- `onOrderPlaced`: Callback when order is placed

**Features**:
- Browse snacks menu
- Add/remove items from cart
- Flexible payment options
- Real-time calculation

**Usage**:
```jsx
<SnacksOrderingWidget 
  bookingId={bookingId}
  showId={showId}
  theatreId={theatreId}
  onOrderPlaced={(orderData) => handleOrderPlaced(orderData)}
/>
```

### 2. RealTimeDeliveryTracking
**Purpose**: Live delivery status tracking
**Props**:
- `orderId`: Snack order ID
- `autoRefresh`: Auto-refresh interval (default: true)

**Features**:
- Real-time status updates
- Delivery personnel details
- Seat highlighting
- Timeline progress
- ETA and actual delivery time

**Usage**:
```jsx
<RealTimeDeliveryTracking 
  orderId={orderId}
  autoRefresh={true}
/>
```

---

## 🚀 Setup Instructions

### 1. Database Setup
```bash
# Run the migration script
mysql -u root -p bookmyshow < snacks-delivery-migration.sql

# Verify tables created
SHOW TABLES; -- Should see delivery_personnel table
DESCRIBE snack_orders; -- Should see new columns
```

### 2. Backend Setup
- Entities created: ✅ DeliveryPersonnel, DeliveryStatus
- Repositories created: ✅ DeliveryPersonnelRepository
- Services enhanced: ✅ SnackOrderService
- Controllers created: ✅ DeliveryController
- Update application.properties if needed

**Compile and run**:
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

### 3. Frontend Setup
- ✅ SnacksOrderingWidget.js created
- ✅ RealTimeDeliveryTracking.js created
- ✅ CSS files created

**Start frontend**:
```bash
cd frontend
npm install
npm start
```

### 4. Add Sample Delivery Personnel
```sql
INSERT INTO delivery_personnel (name, phone_number, theatre_id, is_active) 
VALUES 
('Rajesh Kumar', '9876543210', 1, TRUE),
('Priya Singh', '9876543211', 1, TRUE),
('Amit Patel', '9876543212', 1, TRUE),
('Neha Sharma', '9876543213', 2, TRUE);
```

---

## 🔗 Integration Guide

### Add to BookingConfirmation
```jsx
import SnacksOrderingWidget from './SnacksOrderingWidget';

function BookingConfirmation() {
  // ... existing code ...
  const [snackOrderId, setSnackOrderId] = useState(null);

  return (
    <div>
      {/* Existing booking confirmation UI */}
      
      {/* Add snacks ordering section */}
      {!snackOrderId ? (
        <SnacksOrderingWidget
          bookingId={bookingId}
          showId={show.id}
          theatreId={show.theatre.id}
          onOrderPlaced={(orderData) => {
            setSnackOrderId(orderData.id);
            // Navigate to tracking or show confirmation
          }}
        />
      ) : (
        <RealTimeDeliveryTracking orderId={snackOrderId} />
      )}
    </div>
  );
}

export default BookingConfirmation;
```

### Add to Navbar
Create a link to user's active orders:
```jsx
<Link to="/my-orders">
  🍿 My Orders
</Link>
```

---

## 🌍 Real-World Workflow

### Scenario 1: Customer Orders Snacks
1. **Customer books movie tickets** → Gets seats A1, A2
2. **Post-booking, snacks widget appears** → Shows available items
3. **Customer adds items to cart** → Popcorn (2), Coke (1)
4. **Payment method selected** → Uses 100 points + 350 cash
5. **Order placed** → System creates snack order
6. **Delivery assigned** → Rajesh Kumar (deliverer) assigned
7. **Real-time tracking starts** → Customer sees live updates
8. **Deliverer arrives** → Locates seats A1, A2
9. **Order delivered** → Status updated to DELIVERED
10. **Confirmation** → Celebration emoji 🎉

### Scenario 2: Delivery Manager View
1. **Check active deliveries** → Dashboard shows 15 pending orders
2. **Person distribution** → Assigns 3-4 orders per delivery person
3. **Track progress** → Monitor in-transit orders
4. **Handle issues** → Mark failed deliveries
5. **Generate reports** → Revenue, delivery time metrics

### Scenario 3: Real-Time Tracking (Customer)
```
⏳ ORDER STATUS: PENDING → 
👤 ASSIGNED (Rajesh - 9876543210) → 
🚶 IN_TRANSIT (ETA: 2 mins) → 
✅ DELIVERED (Arrived at 7:35 PM)
```

---

## 📊 Sample Queries

### Get Today's Orders
```sql
SELECT 
    so.id,
    so.user_id,
    so.seat_numbers,
    so.delivery_status,
    so.total_amount,
    dp.name,
    m.name as movie
FROM snack_orders so
LEFT JOIN delivery_personnel dp ON so.delivery_personnel_id = dp.id
LEFT JOIN shows s ON so.show_id = s.id
LEFT JOIN movies m ON s.movie_id = m.id
WHERE DATE(so.order_time) = CURDATE()
ORDER BY so.order_time DESC;
```

### Revenue Report
```sql
SELECT 
    DATE(order_time) as date,
    COUNT(*) as orders,
    SUM(total_amount) as revenue,
    SUM(points_used) as points_distributed,
    SUM(money_paid) as cash_collected
FROM snack_orders
WHERE delivery_status = 'DELIVERED'
GROUP BY DATE(order_time)
ORDER BY date DESC;
```

---

## 🔧 Troubleshooting

| Issue | Solution |
|-------|----------|
| Delivery personnel not assigned | Check if active personnel exist for theatre: `SELECT * FROM delivery_personnel WHERE theatre_id=? AND is_active=TRUE` |
| Seat numbers showing as "Unknown" | Verify BookingSeat records: `SELECT * FROM booking_seats WHERE booking_id=?` |
| Orders stuck in PENDING | Check timeout logic and update stuck orders to FAILED |
| Real-time updates not working | Verify frontend polling interval is set correctly (5 sec default) |
| Points deduction issues | Review SnackReward records and expiration dates |

---

## 📱 Frontend Route Example
```javascript
// In App.js or Router.js
import BookingConfirmation from './components/BookingConfirmation';
import MySnackOrders from './components/MySnackOrders'; // New component

<Routes>
  <Route path="/booking/:bookingId" element={<BookingConfirmation />} />
  <Route path="/my-orders" element={<MySnackOrders />} />
</Routes>
```

---

## 🎓 Key Learnings

1. **Seat Integration**: Snack orders are automatically linked to booking seats using `booking_id`
2. **Flexible Payments**: Points and cash can be combined for partial/full payment
3. **Real-Time Tracking**: Frontend polls every 5 seconds for delivery updates
4. **Delivery Assignment**: Random selection (production should use optimization algorithm)
5. **Scalability**: Indexed queries ensure performance with large datasets

---

## 📞 Support & Enhancements

### Future Enhancements
- [ ] Push notifications for delivery updates
- [ ] Rating & review system for snacks
- [ ] Recommendation engine based on movie genre
- [ ] Loyalty program integration
- [ ] Admin dashboard for analytics
- [ ] SMS notifications
- [ ] Voice call alerts

### API Endpoints Summary
| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/snacks/order` | Place snack order |
| POST | `/delivery/assign/{orderId}` | Assign delivery personnel |
| GET | `/delivery/track/{orderId}` | Get real-time tracking |
| PUT | `/delivery/status/{orderId}` | Update delivery status |
| GET | `/delivery/seats/{bookingId}` | Get seat numbers |
| GET | `/delivery/available/{theatreId}` | Check available personnel |

---

**Version**: 1.0.0  
**Last Updated**: February 2024  
**Maintainer**: BookMyShow Dev Team
