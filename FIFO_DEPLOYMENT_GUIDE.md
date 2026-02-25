# ⚡ FIFO Reward System - Quick Deployment Guide

## 🚀 Step-by-Step Deployment

### Step 1: Database Migration (⏱️ 2 minutes)

```bash
# Navigate to project root
cd d:\Final_Year_Project\BMS

# Run the migration (creates snack_reward table + adds columns)
mysql -u root -p bookmyshow < backend/src/main/resources/snacks-delivery-migration.sql
```

**Verify Migration**:
```bash
mysql -u root -p bookmyshow
DESC snack_reward;
# Should show: id, user_id, points, remaining_points, earned_at, expires_at

SELECT * FROM snack_reward LIMIT 1;
# Should return empty (no data yet, that's OK)
```

---

### Step 2: Backend Compilation (⏱️ 3-5 minutes)

```bash
# Navigate to backend
cd backend

# Clean and rebuild
mvn clean install

# If BUILD SUCCESS appears ✓ - continue to step 3
```

**If compilation fails**:
- Check Java version: `java -version` (should be 17+)
- Delete target folder: `rm -r target`
- Retry: `mvn clean install`

---

### Step 3: Start Backend Server (⏱️ 1 minute)

```bash
# Start Spring Boot
mvn spring-boot:run

# Should see: "Started Application in X.XXX seconds"
# Verify endpoint: http://localhost:8090/actuator/health
```

**Expected Log Output**:
```
INFO: Server started on port 8090
INFO: Application started successfully
```

---

### Step 4: Test the FIFO System (⏱️ 5 minutes)

#### 4.1 Create Test Rewards

```bash
mysql -u root -p bookmyshow

INSERT INTO snack_reward
(user_id, points, remaining_points, earned_at, expires_at)
VALUES 
('testuser123', 100, 100, NOW(), DATE_ADD(NOW(), INTERVAL 30 MINUTE)),
('testuser123', 80, 80, DATE_ADD(NOW(), INTERVAL 2 MINUTE), DATE_ADD(NOW(), INTERVAL 32 MINUTE)),
('testuser123', 60, 60, DATE_ADD(NOW(), INTERVAL 4 MINUTE), DATE_ADD(NOW(), INTERVAL 34 MINUTE));

# Verify
SELECT id, user_id, points, remaining_points FROM snack_reward WHERE user_id='testuser123';
# Should show 3 rows: ids 1,2,3 with points 100,80,60

exit;
```

#### 4.2 Place Order with Points

Using Postman or curl:

```bash
curl -X POST http://localhost:8090/snacks/order \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "testuser123",
    "bookingId": 1,
    "items": [
      {"snackId": 1, "quantity": 2}
    ],
    "pointsToUse": 120,
    "seatNumbers": "A1",
    "deliveryTiming": "during-movie",
    "deliveryWindow": "8:00 PM - 8:15 PM"
  }'
```

**Expected Response**:
```json
{
  "id": 123,
  "status": "SUCCESS",
  "userId": "testuser123",
  "pointsUsed": 120,
  "moneyPaid": 0,
  "remainingPoints": 120,
  "message": "Order placed using points. No payment required."
}
```

**Backend Logs Should Show**:
```
💳 Starting points deduction for userId: testuser123, PointsToUse: 120
✅ Available points: 240 (sufficient for deduction)
📊 Found 3 valid rewards for FIFO deduction
   Processing Reward ID: 1 | Remaining: 100
     ✓ Deducted 100 points. New remaining: 0
   Processing Reward ID: 2 | Remaining: 80
     ✓ Deducted 20 points. New remaining: 60
✅ Points deduction completed successfully!
```

#### 4.3 Verify FIFO Deduction in Database

```bash
mysql -u root -p bookmyshow

SELECT id, user_id, points, remaining_points FROM snack_reward WHERE user_id='testuser123';
```

**Expected Result**:
```
| id | user_id     | points | remaining_points | 
|----|-------------|--------|------------------|
| 1  | testuser123 | 100    | 0                | ← Fully depleted (oldest)
| 2  | testuser123 | 80     | 60               | ← Partially used
| 3  | testuser123 | 60     | 60               | ← Untouched
```

✅ **FIFO deduction working correctly!**

---

## 🧪 Test Cases

### Test 1: Full Points Payment
```
User has: 100 points
User uses: 100 points
Expected: Reward depleted to 0, only 1 reward affected
```

### Test 2: Partial Points Payment
```
User has: 100 + 80 + 60 = 240 points
User uses: 120 points
Expected: 
  - Reward 1: 100→0 (depleted)
  - Reward 2: 80→60 (partially used)
  - Reward 3: 60→60 (untouched)
```

### Test 3: Insufficient Points
```
User has: 100 points
User tries: 150 points
Expected: Error "Insufficient reward points"
```

### Test 4: Expired Rewards
```
User has: 100 (expired) + 80 (active) = 80 available
User uses: 90 points
Expected: Error "Insufficient reward points"
```

### Test 5: Transaction Rollback
```
User has: 100 points
Deduction starts → Network error during save
Expected: All updates rollback, user keeps 100 points
```

---

## 📊 Monitoring & Debugging

### Check Available Points

```bash
curl -X GET http://localhost:8090/snacks/available-points/testuser123
# Response: {"availablePoints": 120}
```

### View All Rewards

```bash
mysql -u root -p bookmyshow
SELECT id, user_id, earned_at, expires_at, points, remaining_points 
FROM snack_reward 
WHERE user_id='testuser123'
ORDER BY earned_at ASC;
```

### Check Order with Deductions

```bash
mysql -u root -p bookmyshow
SELECT id, user_id, booking_id, total_amount, points_used, money_paid, order_time 
FROM snack_orders 
WHERE user_id='testuser123' 
ORDER BY order_time DESC;
```

### Trace Points Usage History

```bash
mysql -u root -p bookmyshow
SELECT 
  sr.id as reward_id,
  sr.points as original_points,
  sr.remaining_points as current_remaining,
  (sr.points - sr.remaining_points) as used_in_orders,
  sr.earned_at,
  sr.expires_at
FROM snack_reward sr
WHERE sr.user_id = 'testuser123'
ORDER BY sr.earned_at ASC;
```

---

## 🔧 Troubleshooting

### Scenario 1: Build Fails

```
[ERROR] COMPILATION ERROR
```

**Solution**:
- [ ] Check Java version: `java -version` (need 17+)
- [ ] Clear Maven cache: `rm -rf ~/.m2/repository`
- [ ] Rebuild: `mvn clean install -U`

---

### Scenario 2: Database Connection Error

```
ERROR: Can't connect to MySQL server
```

**Solution**:
- [ ] Verify MySQL running: `mysql -u root -p`
- [ ] Check application.properties database config
- [ ] Verify bookmyshow database exists: `SHOW DATABASES;`

---

### Scenario 3: Points Not Deducting

```
Response OK but remainingPoints unchanged in DB
```

**Solution**:
- [ ] Check backend logs for exceptions
- [ ] Verify `@Transactional` annotation on deductPoints()
- [ ] Ensure earned_at is populated (for FIFO ordering)
- [ ] Check: `SELECT COUNT(*) FROM snack_reward WHERE remaining_points > 0`

---

### Scenario 4: Wrong Reward Depleted

```
Recent reward depleted instead of oldest
```

**Solution**:
- [ ] Check query orders by: `earned_at ASC` (oldest first)
- [ ] Verify database: `SELECT * ORDER BY earned_at DESC`
- [ ] Ensure earned_at is populated correctly

---

## ✅ Success Checklist

- [ ] Database migration completed successfully
- [ ] `snack_reward` table exists with all columns
- [ ] Backend compiles without errors
- [ ] Server starts on port 8090
- [ ] Test rewards created in database
- [ ] Order placed successfully with points
- [ ] Remaining points updated correctly
- [ ] FIFO order verified (oldest depleted first)
- [ ] Logs show proper deduction sequence
- [ ] Transaction safety verified (no partial updates)

---

## 📞 Quick Commands Reference

```bash
# Database
mysql -u root -p bookmyshow < snacks-delivery-migration.sql

# Backend
cd backend && mvn clean install && mvn spring-boot:run

# Test endpoint
curl -X POST http://localhost:8090/snacks/order -H "Content-Type: application/json" -d '{...}'

# Check logs
tail -f backend/logs/application.log

# View rewards
mysql -u root -p bookmyshow -e "SELECT * FROM snack_reward WHERE user_id='testuser123';"
```

---

## 🎯 Expected Timeline

| Step | Task | Time |
|------|------|------|
| 1 | Database Migration | 2 min |
| 2 | Backend Build | 3-5 min |
| 3 | Start Server | 1 min |
| 4 | Create Test Data | 2 min |
| 5 | Place Test Order | 1 min |
| 6 | Verify Results | 2 min |
| **Total** | **Full Deployment** | **11-13 min** |

---

## 🔐 Production Checklist

- [ ] Database has proper backup before migration
- [ ] New columns added to existing snack_reward table (if exists)
- [ ] Existing remainingPoints initialized to current points
- [ ] All transactions use `@Transactional`
- [ ] Error handling comprehensive
- [ ] Logging enabled for audit trail
- [ ] Unit tests written and passing
- [ ] Load testing done (concurrent deductions)
- [ ] Rollback plan documented

---

**Status**: ✅ Ready for Deployment  
**Estimated Time**: 15 minutes  
**Risk Level**: Low (isolated to points deduction layer)  
**Rollback**: Simple (revert to previous code version)
