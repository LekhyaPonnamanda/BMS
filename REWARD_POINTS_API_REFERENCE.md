# Reward Points System - API Reference

## Overview
This document provides API endpoint references for the reward points system.

## Reward Points Endpoints

### 1. Get User's Active Points

**Endpoint:** `GET /api/users/{userId}/points`

**Description:** Get total available active points for a user (non-expired, ACTIVE status only)

**Response:**
```json
{
  "totalActivePoints": 225,
  "activeRewardsCount": 2,
  "rewards": [
    {
      "id": 1,
      "userId": "user123",
      "points": 100,
      "remainingPoints": 100,
      "status": "ACTIVE",
      "earnedAt": "2024-01-15T10:00:00",
      "expiresAt": "2024-01-15T10:15:00"
    },
    {
      "id": 2,
      "userId": "user123",
      "points": 125,
      "remainingPoints": 125,
      "status": "ACTIVE",
      "earnedAt": "2024-01-15T10:05:00",
      "expiresAt": "2024-01-15T10:20:00"
    }
  ]
}
```

### 2. Place Order with Points (Snack Order)

**Endpoint:** `POST /api/snack-orders`

**Description:** Place a snack order with point deduction (FIFO order, with rollback on failure)

**Request Body:**
```json
{
  "userId": "user123",
  "bookingId": 456,
  "items": [
    {
      "snackId": 1,
      "quantity": 2
    },
    {
      "snackId": 5,
      "quantity": 1
    }
  ],
  "userPoints": 225,
  "deliveryTiming": "before-movie",
  "deliveryWindow": "7:30 PM - 7:45 PM",
  "seatNumbers": "A1, A2"
}
```

**Success Response (200 OK):**
```json
{
  "id": 789,
  "userId": "user123",
  "bookingId": 456,
  "totalAmount": 300,
  "pointsUsed": 225,
  "moneyPaid": 75,
  "orderTime": "2024-01-15T10:08:00",
  "seatNumbers": "A1, A2",
  "deliveryStatus": "PENDING",
  "estimatedDeliveryTime": "2024-01-15T10:13:00",
  "deliveryTimingPreference": "before-movie",
  "deliveryWindow": "7:30 PM - 7:45 PM",
  "message": "You need to pay Rs. 75; points used partially.",
  "status": "SUCCESS",
  "remainingPoints": 0
}
```

**Failure Response (400 Bad Request):**
```json
{
  "error": "Insufficient reward points. Available: 100, Requested: 225",
  "status": "ERROR"
}
```

**On Order Failure (Rollback):**
- All deducted points automatically restored to ACTIVE status
- User receives full refund of points
- Complete transaction rollback

### 3. Confirm Ticket Booking (Award Points)

**Endpoint:** `POST /api/bookings/confirm`

**Description:** Confirm ticket booking - automatically awards 100 points

**Request Body:**
```json
{
  "showId": 10,
  "seatIds": [1, 2],
  "userId": "user123",
  "phoneNumber": "9876543210",
  "email": "user@example.com"
}
```

**Success Response (200 OK):**
```json
{
  "id": 456,
  "showId": 10,
  "seatIds": [1, 2],
  "status": "CONFIRMED"
}
```

**Automatic Actions on Success:**
- Booking status changed to CONFIRMED
- 100 reward points awarded to user
- Points set with:
  - Status: ACTIVE
  - Points: 100
  - remainingPoints: 100
  - expiresAt: NOW + 15 minutes

**Points Not Awarded If:**
- Booking confirmation fails
- Network error occurs
- (Warning: Points failure won't fail the booking itself)

### 4. Get Specific Order Tracking

**Endpoint:** `GET /api/snack-orders/{orderId}/tracking`

**Description:** Get detailed tracking information for an order

**Response:**
```json
{
  "orderId": 789,
  "userId": "user123",
  "bookingId": 456,
  "seatNumbers": "A1, A2",
  "deliveryStatus": "ASSIGNED",
  "deliveryStatusDescription": "Delivery assigned",
  "showTime": "2024-01-15T19:00:00",
  "movieName": "Pushpa 2",
  "theatreName": "Inox Premier",
  "deliveryPersonName": "Raj Kumar",
  "deliveryPersonPhone": "9988776655",
  "totalAmount": 300,
  "pointsUsed": 225,
  "moneyPaid": 75,
  "orderTime": "2024-01-15T10:08:00",
  "estimatedDeliveryTime": "2024-01-15T10:13:00",
  "actualDeliveryTime": null,
  "deliveryNotes": "Leave with seat attendant if user not available",
  "items": [
    {
      "snackName": "Popcorn Large",
      "quantity": 2,
      "price": 150
    },
    {
      "snackName": "Coke Large",
      "quantity": 1,
      "price": 100
    }
  ]
}
```

## Internal/Admin Endpoints

### 5. Mark Expired Points (Manual)

**Endpoint:** `POST /api/admin/rewards/mark-expired` (Requires Admin)

**Description:** Manually mark all expired active rewards as EXPIRED

**Response:**
```json
{
  "status": "SUCCESS",
  "markedCount": 15,
  "message": "Marked 15 rewards as EXPIRED"
}
```

### 6. Get Rewards Statistics

**Endpoint:** `GET /api/admin/rewards/statistics` (Requires Admin)

**Description:** Get system-wide reward statistics

**Response:**
```json
{
  "totalRewards": 1250,
  "activeRewards": 450,
  "usedRewards": 650,
  "expiredRewards": 150,
  "totalPointsActive": 45000,
  "totalPointsUsed": 65000,
  "totalPointsExpired": 15000,
  "usersWithActivePoints": 187,
  "averagePointsPerUser": 240.86
}
```

## Error Responses

### Common Error Codes

**400 Bad Request:**
```json
{
  "error": "Invalid request parameters",
  "details": "User ID cannot be empty",
  "status": "ERROR",
  "code": "INVALID_INPUT"
}
```

**401 Unauthorized:**
```json
{
  "error": "Authentication required",
  "status": "ERROR",
  "code": "AUTH_REQUIRED"
}
```

**402 Insufficient Points:**
```json
{
  "error": "Insufficient reward points",
  "details": "Available: 50, Requested: 100",
  "status": "ERROR",
  "code": "INSUFFICIENT_POINTS"
}
```

**404 Not Found:**
```json
{
  "error": "Resource not found",
  "details": "Order ID 999 not found",
  "status": "ERROR",
  "code": "NOT_FOUND"
}
```

**409 Conflict (Expired Points):**
```json
{
  "error": "Points have expired",
  "details": "Cannot use points that expired more than 15 minutes ago",
  "status": "ERROR",
  "code": "POINTS_EXPIRED"
}
```

**500 Internal Server Error:**
```json
{
  "error": "Internal server error",
  "details": "Database connection failed",
  "status": "ERROR",
  "code": "INTERNAL_ERROR"
}
```

## Point Status Flow

```
BOOKING CONFIRMED
       ↓
POST /api/bookings/confirm
       ↓
Auto: awardPointsForSuccessfulBooking()
       ↓
Points Created (Status: ACTIVE)
       ↓
GET /api/users/{userId}/points
(Shows 100 points available)
       ↓
POST /api/snack-orders (use 100 points)
       ↓
Points Marked as USED
Remaining: 0
       ↓
Order Success OR Order Failure
       ↓
Success: Points remain USED
Failure: Auto-Rollback (USED → ACTIVE)
       ↓
If Not Used: 15 minutes elapse
       ↓
Scheduled Task Every 60 Seconds
Status: ACTIVE → EXPIRED
       ↓
GET /api/users/{userId}/points
(Points no longer shown - status: EXPIRED)
```

## Request/Response Format

### DateTime Format
- ISO 8601: `2024-01-15T10:08:00`
- Timezone: UTC
- No milliseconds in responses

### Amount Format
- All amounts in rupees (Rs.)
- Integer values (no decimal places)
- Points treated as 1 Point = 1 Rupee equivalent

### Pagination (if applicable)
- Limit: `0-100` items per page
- Default: `20` items
- Use `?page=0&limit=20` query parameters

## Rate Limiting

- Point deduction: No limit per user
- Point queries: 100 requests per minute per user
- Admin endpoints: 50 requests per minute

## Versioning

Current API Version: **1.0**

Endpoints might change in future versions with deprecation notices.

## Integration Examples

### Example 1: Complete Booking & Order Flow

```bash
# 1. Confirm booking (awards 100 points)
curl -X POST http://localhost:8080/api/bookings/confirm \
  -H "Content-Type: application/json" \
  -d '{
    "showId": 10,
    "seatIds": [1, 2],
    "userId": "user123",
    "phoneNumber": "9876543210",
    "email": "user@example.com"
  }'

# Response: Points awarded (100 points available)

# 2. Check available points
curl http://localhost:8080/api/users/user123/points

# Response: 100 points available

# 3. Place snack order using points
curl -X POST http://localhost:8080/api/snack-orders \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user123",
    "bookingId": 456,
    "items": [{"snackId": 1, "quantity": 1}],
    "userPoints": 100,
    "deliveryTiming": "before-movie",
    "deliveryWindow": "7:30 PM - 7:45 PM"
  }'

# Response: Order placed, 100 points used, 0 remaining
```

### Example 2: Checking Expiry

```bash
# At time T (immediately after booking)
# Points: 100 (ACTIVE, expires at T+15min)

# At time T+10 min
curl http://localhost:8080/api/users/user123/points
# Response: 100 points still available

# At time T+20 min
curl http://localhost:8080/api/users/user123/points
# Response: 0 points (marked as EXPIRED by scheduler)
```

## Support & Debugging

### Enable Debug Logging

Set in `application.properties`:
```properties
logging.level.com.bookmyshow.service.SnackRewardService=DEBUG
logging.level.com.bookmyshow.service.SnackOrderService=DEBUG
```

### Health Check
```bash
curl http://localhost:8080/actuator/health
```

### Check Active Tasks
```bash
curl http://localhost:8080/actuator/scheduledtasks
```
