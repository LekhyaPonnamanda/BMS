# Reward Points System - Implementation Guide

## Overview

This document describes the implementation of a comprehensive reward points system that awards points immediately after successful ticket bookings with no minimum requirements. Points expire in exactly 15 minutes and are managed with strict transactional consistency.

## Requirements Met

✅ **Immediate Point Awards**: Users receive reward points immediately after successful ticket booking
✅ **No Minimum Requirement**: Users can earn points unlimited times with no booking threshold
✅ **Immediate Availability**: Points can be used immediately upon creation (before expiry)
✅ **Point Storage**: Each reward entry stores:
   - User ID
   - Points earned (100 points per booking)
   - Creation time (booking confirmation)
   - Expiry time (exactly 15 minutes after creation)
   - Status (ACTIVE, USED, EXPIRED)

✅ **Point Usage Rules**:
   - Only ACTIVE and non-expired points can be used
   - Total available points calculated excluding expired ones
   - Expired points never counted or usable

✅ **FIFO Deduction**: 
   - Points deducted in FIFO order (oldest created first)
   - Points marked as USED after deduction
   - Full tracking of deduction details

✅ **Rollback Mechanism**:
   - If order fails after point deduction, points automatically rolled back
   - Transactional consistency prevents inconsistencies
   - Points restored to ACTIVE status

✅ **Automatic Expiry Handling**:
   - Scheduled task marks expired points every 60 seconds
   - Only ACTIVE points included in availability calculations
   - EXPIRED status prevents any usage

## Implementation Details

### 1. Database Schema Update

#### New Column Addition

Add the `status` enum column to the `snack_reward` table:

```sql
-- Migration SQL (Run on existing database)
ALTER TABLE snack_reward ADD COLUMN status VARCHAR(20) DEFAULT 'ACTIVE' AFTER expires_at;

-- Add index for better query performance
CREATE INDEX idx_user_status_expiry ON snack_reward(user_id, status, expires_at);
```

### 2. Entity Changes

#### RewardStatus Enum (NEW)
- Location: `com.bookmyshow.entity.RewardStatus`
- Values:
  - `ACTIVE`: Points available for use and not expired
  - `USED`: Points have been deducted from an order
  - `EXPIRED`: Points exceeded their 15-minute expiry window

#### SnackReward Entity (UPDATED)
- Added field: `status: RewardStatus` (default: ACTIVE)
- All reward workflows now track status transitions
- Constructor initializes status to ACTIVE

### 3. Repository Updates

#### New Query Methods (SnackRewardRepository)

```java
// Get total ACTIVE non-expired points
Integer getAvailablePoints(String userId)

// Find valid rewards for FIFO deduction
List<SnackReward> findValidRewards(String userId)

// Find all usable rewards (ACTIVE or USED, non-expired)
List<SnackReward> findAllUsableRewards(String userId)

// Find expired ACTIVE rewards (for cleanup)
List<SnackReward> findExpiredActiveRewards(String userId)

// Find all expired rewards across users (for batch cleanup)
List<SnackReward> findAllExpiredActiveRewards()

// Get USED points balance for rollback scenarios
Integer getUsedPointsBalance(String userId)
```

### 4. Service Layer Changes

#### SnackRewardService (MAJOR REFACTOR)

**Key Method Changes:**

1. **`awardPointsForSuccessfulBooking(String userId, Long bookingId): SnackReward`**
   - NEW: Awards 100 points immediately after booking success
   - REMOVED: Minimum booking requirement (was 2 bookings in 15 min)
   - Points automatically set to ACTIVE status
   - Expiry set to exactly 15 minutes from creation

2. **`deductPointsWithTracking(String userId, int pointsToUse): Map<String, Object>`**
   - NEW: Captures deduction details for rollback
   - Returns map with affected reward IDs and amounts
   - Marks points as USED when deducted
   - FIFO order guarantee (oldest points first)
   - Validates sufficient points before deduction

3. **`rollbackPointDeduction(String userId, Map deductionDetails): void`**
   - NEW: Rolls back points marked as USED
   - Restores USED points to ACTIVE status
   - Takes deduction details from tracking map
   - Called automatically if order placement fails

4. **`markExpiredPoints(): void`**
   - NEW: Marks ACTIVE points as EXPIRED
   - Called by scheduled task every 60 seconds
   - Only affects points past expiry time

5. **`getActivePoints(String userId): int`**
   - UPDATED: Only counts ACTIVE, non-expired points
   - Expired points excluded from calculation

6. **`deductPoints(String userId, int pointsToUse): void`** (LEGACY)
   - Kept for backward compatibility
   - Delegates to `deductPointsWithTracking`

#### BookingService (UPDATED)

In `confirmBooking()` method:
- Calls new `awardPointsForSuccessfulBooking()` after booking confirmation
- Passes booking ID for tracking
- Wrapped in try-catch to prevent booking failure if reward award fails
- Logs success/failure appropriately

#### SnackOrderService (UPDATED)

In `placeOrderWithPoints()` method:
- Uses `deductPointsWithTracking()` to capture deduction details
- Wraps order save in try-catch for rollback handling
- If order save fails, calls `rollbackPointDeduction()` automatically
- Marked with `@Transactional(rollbackFor = Exception.class)` for consistency
- Complete transaction rollback if any error occurs

### 5. Scheduled Tasks

#### RewardExpiryScheduler (NEW)
- Location: `com.bookmyshow.service.RewardExpiryScheduler`
- **`markExpiredPointsTask()`**:
  - Scheduled to run every 60 seconds (1 minute)
  - Finds all expired ACTIVE rewards
  - Marks them with EXPIRED status
  - Prevents expired points from being used

- **`markAllExpiredRewards()`**:
  - Manual cleanup method
  - Can be called via API endpoint or CLI
  - Returns count of marked rewards

- **`logExpiryStatistics()`**:
  - Optional: Provides expiry statistics
  - Helps with monitoring and debugging

**Requirements:**
- `@EnableScheduling` must be present in main application class (already configured)
- Task runs automatically on application startup

## Point Lifecycle

```
1. BOOKING CONFIRMED
   ↓
2. AWARD POINTS (100 points)
   → Status: ACTIVE
   → Created at: NOW
   → Expires at: NOW + 15 minutes
   ↓
3. BEFORE EXPIRY (0-15 minutes)
   → Points available for use
   → Can be deducted for orders
   ↓
4. POINT DEDUCTION (FIFO Order)
   → Status: ACTIVE → USED
   → Placed in order
   ↓
5a. ORDER SUCCESS
   → Points remain USED
   → Not available for future use
   
5b. ORDER FAILURE
   → Status: USED → ACTIVE (ROLLBACK)
   → Points restored to available
   ↓
6. AFTER EXPIRY (> 15 minutes)
   → Scheduled task marks as EXPIRED
   → Status: ACTIVE → EXPIRED
   → Points no longer usable or counted
```

## API Integration Points

### 1. Booking Success Flow
```
POST /api/bookings/confirm
→ BookingService.confirmBooking()
→ SnackRewardService.awardPointsForSuccessfulBooking()
→ SnackReward saved with status: ACTIVE
```

### 2. Snack Order Placement
```
POST /api/snack-orders
→ SnackOrderService.placeOrderWithPoints()
→ SnackRewardService.deductPointsWithTracking()
→ Points marked as USED
→ If order fails → rollbackPointDeduction()
→ Points restored to ACTIVE
```

### 3. Points Availability
```
GET /api/users/{userId}/points
→ SnackRewardService.getActivePoints()
→ Returns sum of ACTIVE non-expired points
```

## Database Migration

### For New Installations
- JPA `@EntityScan` + `spring.jpa.hibernate.ddl-auto=create-drop` will auto-create the `status` column

### For Existing Installations
Run this SQL:

```sql
-- MySQL
ALTER TABLE snack_reward ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' AFTER expires_at;
CREATE INDEX idx_user_status_expiry ON snack_reward(user_id, status, expires_at);

-- PostgreSQL
ALTER TABLE snack_reward ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE';
CREATE INDEX idx_user_status_expiry ON snack_reward(user_id, status, expires_at);

-- SQL Server
ALTER TABLE snack_reward ADD status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE';
CREATE INDEX idx_user_status_expiry ON snack_reward(user_id, status, expires_at);
```

## Testing Scenarios

### Scenario 1: Award Points on Booking
```
1. User A completes ticket booking (e.g., 2 tickets for Movie X)
2. BookingService.confirmBooking() is called
3. SnackRewardService.awardPointsForSuccessfulBooking() awards 100 points
4. Points saved with:
   - userId: A
   - points: 100
   - remainingPoints: 100
   - status: ACTIVE
   - created: 2024-01-15 10:00:00
   - expires: 2024-01-15 10:15:00
5. User can immediately use these 100 points in snack order
```

### Scenario 2: Use Points in Snack Order (FIFO)
```
1. User A has 3 active reward entries:
   - Reward 1: 50 points, created at 10:00
   - Reward 2: 100 points, created at 10:05
   - Reward 3: 75 points, created at 10:10
   Total: 225 points

2. User orders snacks totaling Rs. 150, wants to use all points

3. SnackOrderService.placeOrderWithPoints(userId, 225) is called

4. FIFO deduction occurs:
   → Reward 1 (50 points, oldest) → USED, remaining: 0
   → Reward 2 (100 points, next oldest) → USED, remaining: 0
   → Need 25 more from Reward 3 (75 points) → USED, remaining: 50
   
5. Order saved successfully
6. Points deducted: 150
7. Remaining after order: 75 points (from Reward 3)
```

### Scenario 3: Order Failure with Rollback
```
1. Points deduction tracked: Map with Reward IDs and amounts
2. Order save fails (e.g., database error)
3. Exception caught in SnackOrderService.placeOrderWithPoints()
4. Automatic rollback triggered:
   - Reward 1: Status USED → ACTIVE, remaining: 50
   - Reward 2: Status USED → ACTIVE, remaining: 100
   - Reward 3: Status USED → ACTIVE, remaining: 75
5. User available points restored to 225
6. Transaction fully rolled back
7. Error returned to client
```

### Scenario 4: Point Expiry
```
Timeline:
- 10:00:00 - Points created, status: ACTIVE, expires: 10:15:00
- 10:10:00 - User uses half the points, half marked USED, half remains ACTIVE
- 10:15:01 - Scheduled task runs (every 60 seconds)
  → Finds ACTIVE points with expireTime <= NOW
  → Marks status ACTIVE → EXPIRED
  → These points no longer counted in getActivePoints()
- 10:30:00 - User tries to use expired points
  → getAvailablePoints() excludes EXPIRED status
  → Points not available for deduction
```

### Scenario 5: Multiple Bookings
```
1. User B books 1 seat at 10:00 → 100 points awarded (ACTIVE, 100 remaining)
2. User B books 1 seat at 10:05 → 100 points awarded (ACTIVE, 100 remaining)
3. User B books 1 seat at 10:10 → 100 points awarded (ACTIVE, 100 remaining)

Total: 300 points in 3 separate entries

User can use all 300 points across multiple orders
Each awarded separately, no minimum requirement
```

## Configuration

### Application Properties
No additional properties needed - system uses defaults:
- Scheduled task runs every 60 seconds (configurable in `RewardExpiryScheduler.@Scheduled(fixedDelay = 60000)`)
- Point expiry: 15 minutes (configurable in `SnackRewardService.REWARD_VALIDITY_MINUTES = 15`)
- Points per booking: 100 (configurable in `SnackRewardService.REWARD_POINTS_IMMEDIATE = 100`)

### To Modify Timing:
```java
// In RewardExpiryScheduler
@Scheduled(fixedDelay = 30000)  // Change to 30 seconds instead of 60

// In SnackRewardService
private static final int REWARD_VALIDITY_MINUTES = 30;  // Change to 30 minutes instead of 15
```

## Monitoring & Debugging

### Check Active Points for User
```sql
SELECT SUM(COALESCE(remaining_points, points)) FROM snack_reward
WHERE user_id = 'USER_ID' 
AND status = 'ACTIVE'
AND expires_at > NOW();
```

### View All Rewards for User
```sql
SELECT * FROM snack_reward 
WHERE user_id = 'USER_ID'
ORDER BY earned_at DESC;
```

### Find Expired Points Not Yet Marked
```sql
SELECT * FROM snack_reward
WHERE status = 'ACTIVE'
AND expires_at <= NOW();
```

### Check Usage Statistics
```sql
SELECT status, COUNT(*) as count, SUM(points) as total_points
FROM snack_reward
GROUP BY status;
```

## Logging

### Key Log Messages
- 🪙 `getActivePoints` - Get active points count log
- 🎉 `awardPointsForSuccessfulBooking` - Point award confirmation
- 💳 `deductPointsWithTracking` - Deduction initiation
- 🔄 `rollbackPointDeduction` - Rollback execution
- 🗑️ `markExpiredPointsTask` - Scheduled expiry marking
- ❌ Error messages with context

### Debug Enabled
Set Spring log level in `application.properties`:
```properties
logging.level.com.bookmyshow.service.SnackRewardService=DEBUG
logging.level.com.bookmyshow.service.SnackOrderService=DEBUG
logging.level.com.bookmyshow.service.RewardExpiryScheduler=DEBUG
```

## Future Enhancements

1. **Configurable Point Values**: Different points for different booking types
2. **Bonus Point Events**: Special promotions with bonus multipliers
3. **Point Transfer**: Allow users to transfer points (fraction support)
4. **Tiered Expiry**: Different expiry times for different reward sources
5. **Referral Points**: Points for referring friends
6. **Dashboard**: Visual point balance and transaction history
7. **Email Notifications**: Notify users before point expiry
8. **Analytics**: Track point usage patterns and trends

## Troubleshooting

### Points Not Showing
- Check scheduled task is running (look for "🗑️ [TIME] Starting scheduled expiry marking task..." in logs)
- Verify points exist and are ACTIVE status: `SELECT * FROM snack_reward WHERE user_id='X' AND status='ACTIVE'`
- Check expiry time hasn't passed

### Rollback Not Working
- Verify transaction boundary includes both deduction and order save
- Check `@Transactional` annotation present on method
- Verify rollbackFor parameter set correctly

### Expired Points Still Showing
- Scheduled task may not have run yet (runs every 60 seconds)
- Manually call `RewardExpiryScheduler.markAllExpiredRewards()`
- Verify status is actually EXPIRED in database

## Files Modified/Created

### New Files Created
- `RewardStatus.java` - Enum for point statuses
- `RewardExpiryScheduler.java` - Scheduled expiry marking task

### Files Modified
- `SnackReward.java` - Added status field
- `SnackRewardRepository.java` - Added new query methods
- `SnackRewardService.java` - Complete refactor
- `BookingService.java` - Award points on booking success
- `SnackOrderService.java` - Rollback mechanism for failed orders

## Summary

This implementation provides a robust, transactionally-consistent reward points system that:
- ✅ Awards 100 points immediately after any successful booking
- ✅ Allows unlimited earning with no minimum requirements
- ✅ Enforces strict 15-minute expiry with automatic cleanup
- ✅ Uses FIFO deduction for fairness
- ✅ Prevents inconsistencies with transactional rollback
- ✅ Tracks all state changes with ACTIVE/USED/EXPIRED status
- ✅ Provides audit trail of all operations

The system is production-ready with comprehensive error handling, logging, and monitoring capabilities.
