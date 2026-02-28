package com.bookmyshow.notification;

import com.bookmyshow.entity.Booking;
import com.bookmyshow.entity.ShowSeat;
import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Call;
import com.twilio.type.PhoneNumber;
import com.twilio.type.Twiml;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PhoneCallNotifier implements Notifier {

    private static final Logger logger = LoggerFactory.getLogger(PhoneCallNotifier.class);

    @Value("${twilio.accountSid:}")
    private String accountSid;

    @Value("${twilio.authToken:}")
    private String authToken;

    @Value("${twilio.fromNumber:}")
    private String fromNumber;

    // ✅ Initialize Twilio when application starts
    @PostConstruct
    public void init() {
        try {
            if (accountSid != null && !accountSid.isEmpty()
                    && authToken != null && !authToken.isEmpty()) {

                Twilio.init(accountSid, authToken);
                logger.info("✅ Twilio initialized successfully");
            } else {
                logger.warn("⚠️ Twilio credentials not configured");
            }
        } catch (Exception e) {
            logger.error("❌ Failed to initialize Twilio: {}", e.getMessage());
        }
    }

    @Override
    public void sendBookingConfirmation(Booking booking, List<ShowSeat> seats) {
        logger.info("PHONE CALL: Booking confirmed. bookingId={}", booking.getId());
    }

    public void sendBookingConfirmation(Booking booking,
                                        List<ShowSeat> seats,
                                        String phoneNumber) {

        try {

            if (phoneNumber == null || phoneNumber.isEmpty()) {
                logger.warn("No phone number found for booking {}", booking.getId());
                return;
            }

            // ✅ FIX: Ensure Indian country code is added
            if (!phoneNumber.startsWith("+")) {
                phoneNumber = "+91" + phoneNumber;
            }

            // ✅ Reminder TwiML Message (1 Hour Before Show)
            String twimlMessage = String.format(
                    "<Response>" +
                            "<Say voice='alice'>Hello %s.</Say>" +
                            "<Pause length='1'/>" +
                            "<Say voice='alice'>This is an important reminder from Book My Show.</Say>" +
                            "<Pause length='1'/>" +
                            "<Say voice='alice'>Your movie %s is scheduled to start in about one hour.</Say>" +
                            "<Pause length='1'/>" +
                            "<Say voice='alice'>Kindly reach the theatre before the show time to avoid missing the beginning.</Say>" +
                            "<Pause length='1'/>" +
                            "<Say voice='alice'>We wish you a wonderful movie experience.</Say>" +
                    "</Response>",
                    booking.getUserName(),
                    booking.getShow().getMovie().getName()
            );

            makePhoneCall(phoneNumber, twimlMessage, booking.getId());

        } catch (Exception e) {
            logger.error("❌ Failed to process phone call for booking {}", booking.getId(), e);
        }
    }

    private void makePhoneCall(String phoneNumber,
                               String twimlMessage,
                               Long bookingId) {

        try {

            if (fromNumber == null || fromNumber.isEmpty()) {
                throw new RuntimeException("Twilio fromNumber not configured");
            }

            Call call = Call.creator(
                    new PhoneNumber(phoneNumber),     // To
                    new PhoneNumber(fromNumber),      // From (Your Twilio Number)
                    new Twiml(twimlMessage)           // Voice message
            ).create();

            logger.info("✅ Phone call sent successfully to {} | SID: {}",
                    phoneNumber, call.getSid());

        } catch (Exception e) {
            logger.error("❌ Failed to make phone call to {} for booking {}: {}",
                    phoneNumber, bookingId, e.getMessage(), e);
            throw new RuntimeException("Failed to make phone call", e);
        }
    }
}