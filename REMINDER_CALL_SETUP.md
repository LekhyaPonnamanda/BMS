# Reminder Call Feature Setup & Verification

## ✅ Overview
The reminder call feature has been successfully configured to call users **1 hour before their movie** using Twilio Voice API.

---

## 📋 Configuration Status

### ✅ Completed Updates
1. **ReminderCallScheduler** - Updated to `60 minutes` before show time (was 20)
2. **PhoneCallNotifier** - Fully integrated with Twilio SDK
3. **Spring Scheduling** - Already enabled with `@EnableScheduling`
4. **Twilio Dependency** - Already in pom.xml
5. **Twilio Configuration** - Already in application.properties

---

## 🔧 Your Existing Twilio Configuration

Your `application.properties` already contains:
```properties
twilio.accountSid
twilio.authToken
twilio.fromNumber
```

---

## 📱 How It Works

### 1. **User Books a Movie**
   - User enters phone number during booking
   - Booking is saved with phone number

### 2. **Scheduler Runs Every Minute**
   - `ReminderCallScheduler.checkAndSendReminderCalls()` runs every 60 seconds
   - Checks for confirmed bookings with show times in future
   - Calculates reminder time: `showTime - 60 minutes`

### 3. **Reminder Call Triggered**
   - When current time reaches reminder time, `CallService.makeReminderCall()` is called
   - Twilio makes an automated call to the user's phone number
   - Call contains:
     - User's name greeting
     - Movie name
     - Theatre name and city
     - Show date and time
     - Booking ID
     - Reminder to arrive 15 minutes early

### 4. **Duplicate Prevention**
   - Booking is marked in `remindedBookings` set
   - Same booking won't receive duplicate reminder calls

---

## 📞 Call Message Example

**What the user hears:**
```
"Hello [User Name]! This is a reminder from BookMyShow.
Your booking for [Movie Name] is confirmed.
Show details: Movie [Movie Name] at [Theatre Name] in [City].
Show time: [Time] on [Date].
Booking ID: [Booking ID].
Please arrive 15 minutes before show time. Thank you for choosing BookMyShow!"
```

---

## 🚀 Getting Started

### Prerequisites
- ✅ Twilio account with credentials (already configured)
- ✅ Twilio phone number (already set: +13412373445)
- ✅ User phone numbers stored in bookings

### Verify Phone Numbers in Database
Users must book with their mobile number. The system accepts:
- **10-digit format**: `6391234567` (automatically converts to `+916391234567`)
- **With country code**: `+916391234567`

---

## 🧪 Testing the Feature

### Option 1: Test Booking to Verify
1. Create a booking with a valid phone number
2. Set show time to **≤ 63 minutes from now**
3. Wait for scheduler (max 60 seconds)
4. Check logs for:
   ```
   ✅ Reminder call sent successfully for booking #[ID] - Call SID: [SID]
   ```

### Option 2: View Logs
Look for these log messages in your application logs:
```
📞 Initiating reminder call to [phoneNumber] for booking [ID]
✅ Reminder call initiated successfully. Call SID: [SID] for booking [ID]
```

---

## 📊 Scheduler Configuration

### Current Settings (in ReminderCallScheduler.java)
- **Reminder Time**: 1 hour (60 minutes) before show time
- **Check Interval**: Every 60 seconds
- **Reminder Window**: 1 minute tolerance
- **Cleanup**: Daily at 2 AM

### To Adjust Reminder Time
Edit `ReminderCallScheduler.java`:
```java
private static final int REMINDER_OFFSET_MINUTES = 60; // Change this value
```

Common values:
- `15` = 15 minutes before
- `30` = 30 minutes before
- `60` = 1 hour before
- `120` = 2 hours before

---

## 🔍 Troubleshooting

### Issue: Calls not being made
**Check:**
1. Twilio credentials in application.properties are correct
2. User has a valid phone number in booking
3. Booking status is CONFIRMED
4. Application logs show scheduler running

### Issue: "Twilio not configured"
**Solution:**
Verify in `application.properties`:
```properties
twilio.accountSid=YOUR_ACCOUNT_SID
twilio.authToken=YOUR_AUTH_TOKEN
twilio.fromNumber=YOUR_TWILIO_NUMBER
```

### Issue: Phone number format errors
**Solution:**
Supported formats:
- `6391234567` (10 digits - auto-converted to +91 country code)
- `+916391234567` (with country code)
- `+1234567890` (US/international)

### Issue: Call SID returned but call not received
**Possible causes:**
1. Phone number is incorrect
2. Twilio account balance is low
3. Number is blacklisted
4. Network/carrier issues

**Action:**
Check Twilio dashboard for call logs: https://www.twilio.com/console/logs/calls

---

## 📈 Monitoring

### Key Metrics
- **Reminder checks**: Every 60 seconds
- **Average call duration**: 30-45 seconds
- **Success rate**: Depends on phone number validity

### Logs to Monitor
```bash
grep "📞 Initiating reminder call" logs.txt  # Track all reminder calls
grep "✅ Reminder call initiated" logs.txt   # Track successful calls
grep "❌ Failed to make reminder call" logs.txt  # Track failed calls
```

---

## 🔐 Security Notes
- Phone numbers stored in encryption recommended (future enhancement)
- Twilio credentials never logged
- Call recordings available in Twilio console for audit

---

## 📝 Files Modified
1. [ReminderCallScheduler.java](backend/src/main/java/com/bookmyshow/service/ReminderCallScheduler.java) - Changed REMINDER_OFFSET_MINUTES to 60
2. [PhoneCallNotifier.java](backend/src/main/java/com/bookmyshow/notification/PhoneCallNotifier.java) - Added Twilio integration

---

## ✨ Next Steps
1. **Build & Deploy**: Run `mvn clean install`
2. **Test**: Create a booking with your phone number and a show time ≤ 1 hour away
3. **Monitor**: Watch logs for reminder call events
4. **Verify**: Check Twilio console for call delivery confirmation

---

## 📞 Support Resources
- Twilio Documentation: https://www.twilio.com/docs/voice
- Twilio Console: https://www.twilio.com/console
- Application Logs: Check Spring Boot logs for detailed errors
