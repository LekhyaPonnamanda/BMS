package com.bookmyshow.service;

import com.bookmyshow.entity.*;
import com.bookmyshow.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class SnackOrderService {
    @Autowired
    private SnackOrderRepository snackOrderRepository;
    @Autowired
    private SnackOrderItemRepository snackOrderItemRepository;
    @Autowired
    private SnackRepository snackRepository;
    @Autowired
    private SnackRewardRepository snackRewardRepository;
    @Autowired
    private SnackRewardService snackRewardService;
    @Autowired
    private BookingRepository bookingRepository;
    @Autowired
    private BookingSeatRepository bookingSeatRepository;
    @Autowired
    private DeliveryPersonnelRepository deliveryPersonnelRepository;
    @Autowired
    private ShowRepository showRepository;

    private static final int ESTIMATED_DELIVERY_MINUTES = 5;

    /**
     * Place a snack order with points and payment logic, including delivery timing preferences.
     * ✅ Includes transactional rollback for order failures
     * Returns a result map with order, message, and payment info.
     */
    @Transactional(rollbackFor = Exception.class)
    public Map<String, Object> placeOrderWithPoints(String userId, Long bookingId, List<Map<String, Object>> items, 
                                                     int userPoints, String deliveryTiming, String deliveryWindow, 
                                                     String seatNumbers) {
        if (items == null || items.isEmpty()) {
            throw new IllegalArgumentException("Cart cannot be empty");
        }

        System.out.println("🔍 Processing order for userId: " + userId + ", pointsAvailable: " + userPoints + ", numItems: " + items.size());
        System.out.println("📽️ Delivery Timing: " + deliveryTiming + ", Window: " + deliveryWindow);

        int totalAmount = 0;
        List<SnackOrderItem> orderItems = new ArrayList<>();
        Map<String, Object> deductionDetails = null;  // Track deduction for rollback
        
        for (Map<String, Object> item : items) {
            Long snackId = Long.valueOf(item.get("snackId").toString());
            int quantity = Integer.parseInt(item.get("quantity").toString());
            
            Snack snack = snackRepository.findById(snackId).orElseThrow(() -> 
                new IllegalArgumentException("Snack not found: " + snackId));
            
            totalAmount += snack.getPrice() * quantity;
            
            SnackOrderItem orderItem = new SnackOrderItem();
            orderItem.setSnack(snack);
            orderItem.setQuantity(quantity);
            orderItems.add(orderItem);
        }

        int pointsUsed = Math.min(userPoints, totalAmount);
        int moneyPaid = totalAmount - pointsUsed;
        
        String message;
        if (userPoints >= totalAmount && totalAmount > 0) {
            message = "Order placed using points. No payment required.";
        } else if (userPoints > 0 && userPoints < totalAmount) {
            message = "You need to pay Rs. " + moneyPaid + "; points used partially.";
        } else {
            message = "You don't have enough points; please pay full amount.";
        }

        // 🔥 DEDUCT POINTS using FIFO logic (BEFORE saving order)
        // ✅ NEW: Capture deduction details for potential rollback
        if (pointsUsed > 0) {
            try {
                System.out.println("🔄 Before deduction - Getting available points...");
                Integer availablePointsBeforeDeduction = snackRewardRepository.getAvailablePoints(userId);
                System.out.println("   Available points before deduction: " + availablePointsBeforeDeduction);
                
                // ✅ NEW: Use deductPointsWithTracking to capture deduction details
                deductionDetails = snackRewardService.deductPointsWithTracking(userId, pointsUsed);
                System.out.println("   Deduction tracked with details: " + deductionDetails);
                
                // Verify after deduction
                Integer availablePointsAfterDeduction = snackRewardRepository.getAvailablePoints(userId);
                System.out.println("   Available points after deduction: " + availablePointsAfterDeduction);
            } catch (Exception e) {
                System.out.println("❌ Error during points deduction: " + e.getMessage());
                // Transaction will be rolled back automatically
                throw new RuntimeException("Failed to deduct points: " + e.getMessage());
            }
        }

        // ✅ NEW: Wrap order save in try-catch to enable rollback if needed
        try {
            // Create and save snack order with delivery tracking
            SnackOrder order = new SnackOrder();
            order.setUserId(userId);
            order.setBookingId(bookingId);
            order.setTotalAmount(totalAmount);
            order.setPointsUsed(pointsUsed);
            order.setMoneyPaid(moneyPaid);
            order.setOrderTime(LocalDateTime.now());
            order.setItems(orderItems);
            order.setDeliveryStatus(DeliveryStatus.PENDING);
            
            // 📽️ Set delivery timing preferences
            order.setDeliveryTimingPreference(deliveryTiming);
            order.setDeliveryWindow(deliveryWindow);
            
            // 🎫 Get and set seat information
            try {
                String finalSeatNumbers = seatNumbers != null && !seatNumbers.isEmpty() 
                    ? seatNumbers 
                    : getSeatNumbersForBooking(bookingId);
                order.setSeatNumbers(finalSeatNumbers);
                System.out.println("🪑 Seat numbers for order: " + finalSeatNumbers);
                System.out.println("📽️ Delivery timing preference: " + deliveryTiming + " | Window: " + deliveryWindow);
            } catch (Exception e) {
                System.out.println("⚠️ Could not fetch seat numbers: " + e.getMessage());
            }
            
            // Get booking and show info
            Booking booking = bookingRepository.findById(bookingId).orElse(null);
            if (booking != null) {
                order.setShow(booking.getShow());
                // Set estimated delivery time to 5 minutes from now
                order.setEstimatedDeliveryTime(LocalDateTime.now().plusMinutes(ESTIMATED_DELIVERY_MINUTES));
            }
            
            snackOrderRepository.save(order);

            // Save order items
            for (SnackOrderItem item : orderItems) {
                item.setSnackOrder(order);
                snackOrderItemRepository.save(item);
            }

            // Get remaining points after deduction
            int remainingPoints = snackRewardRepository
                    .sumActivePointsByUserId(userId, LocalDateTime.now());
            remainingPoints = remainingPoints >= 0 ? remainingPoints : 0;
            
            // Return result
            Map<String, Object> result = new HashMap<>();
            result.put("id", order.getId());
            result.put("userId", order.getUserId());
            result.put("bookingId", order.getBookingId());
            result.put("totalAmount", order.getTotalAmount());
            result.put("pointsUsed", order.getPointsUsed());
            result.put("moneyPaid", order.getMoneyPaid());
            result.put("orderTime", order.getOrderTime().toString());
            result.put("seatNumbers", order.getSeatNumbers());
            result.put("deliveryStatus", order.getDeliveryStatus().toString());
            result.put("estimatedDeliveryTime", order.getEstimatedDeliveryTime() != null ? order.getEstimatedDeliveryTime().toString() : null);
            result.put("message", message);
            result.put("status", "SUCCESS");
            result.put("remainingPoints", remainingPoints);
            
            // 📽️ Include delivery timing information in result
            result.put("deliveryTimingPreference", order.getDeliveryTimingPreference());
            result.put("deliveryWindow", order.getDeliveryWindow());
            
            System.out.println("📊 Order completed. Points used: " + pointsUsed + ", Remaining points: " + remainingPoints);
            System.out.println("📽️ Delivery: " + deliveryTiming + " | Time Window: " + deliveryWindow + " | Seats: " + order.getSeatNumbers());
            return result;
        } catch (Exception e) {
            // ✅ NEW: Rollback points deduction if order save fails
            System.out.println("❌ Order save failed: " + e.getMessage());
            System.out.println("🔄 Attempting to rollback point deduction...");
            if (deductionDetails != null && pointsUsed > 0) {
                try {
                    snackRewardService.rollbackPointDeduction(userId, deductionDetails);
                } catch (Exception rollbackError) {
                    System.out.println("❌ Rollback failed: " + rollbackError.getMessage());
                    // Log or handle rollback failure appropriately
                }
            }
            // Re-throw the exception to rollback the entire transaction
            throw new RuntimeException("Order placement failed: " + e.getMessage());
        }
    }

    // ✅ Get seat numbers for a booking
    @Transactional(readOnly = true)
    public String getSeatNumbersForBooking(Long bookingId) {
        List<BookingSeat> bookingSeats = bookingSeatRepository.findByBookingId(bookingId);
        if (bookingSeats.isEmpty()) {
            return "Unknown";
        }
        
        StringBuilder seatNumbers = new StringBuilder();
        for (int i = 0; i < bookingSeats.size(); i++) {
            BookingSeat bookingSeat = bookingSeats.get(i);
            Seat seat = bookingSeat.getSeat();
            seatNumbers.append(seat.getRowLabel()).append(seat.getSeatNumber());
            if (i < bookingSeats.size() - 1) {
                seatNumbers.append(", ");
            }
        }
        return seatNumbers.toString();
    }

    // ✅ Assign delivery personnel to an order
    @Transactional
    public Map<String, Object> assignDeliveryPersonnel(Long orderId) {
        Map<String, Object> result = new HashMap<>();
        try {
            SnackOrder order = snackOrderRepository.findById(orderId)
                    .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));
            
            if (order.getShow() == null || order.getShow().getTheatre() == null) {
                result.put("status", "ERROR");
                result.put("message", "Cannot assign delivery personnel - theatre information missing");
                return result;
            }
            
            // Get active delivery personnel for this theatre
            List<DeliveryPersonnel> availablePersonnel = deliveryPersonnelRepository
                    .findByTheatreIdAndIsActiveTrue(order.getShow().getTheatre().getId());
            
            if (availablePersonnel.isEmpty()) {
                result.put("status", "ERROR");
                result.put("message", "No delivery personnel available at this theatre");
                return result;
            }
            
            // Randomly assign one (in production, use a proper scheduling algorithm)
            Random random = new Random();
            DeliveryPersonnel assigned = availablePersonnel.get(random.nextInt(availablePersonnel.size()));
            
            order.setDeliveryPersonnel(assigned);
            order.setDeliveryStatus(DeliveryStatus.ASSIGNED);
            snackOrderRepository.save(order);
            
            result.put("status", "SUCCESS");
            result.put("message", "Delivery assigned to " + assigned.getName());
            result.put("deliveryPersonId", assigned.getId());
            result.put("deliveryPersonName", assigned.getName());
            result.put("deliveryPersonPhone", assigned.getPhoneNumber());
            
            System.out.println("✅ Assigned delivery to " + assigned.getName() + " (Phone: " + assigned.getPhoneNumber() + ")");
            
        } catch (Exception e) {
            result.put("status", "ERROR");
            result.put("message", "Error assigning delivery: " + e.getMessage());
            System.out.println("❌ Error: " + e.getMessage());
        }
        return result;
    }

    // ✅ Update delivery status
    @Transactional
    public Map<String, Object> updateDeliveryStatus(Long orderId, String status) {
        Map<String, Object> result = new HashMap<>();
        try {
            SnackOrder order = snackOrderRepository.findById(orderId)
                    .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));
            
            DeliveryStatus newStatus = DeliveryStatus.valueOf(status.toUpperCase());
            order.setDeliveryStatus(newStatus);
            
            // If marking as delivered, record the actual delivery time
            if (newStatus == DeliveryStatus.DELIVERED) {
                order.setActualDeliveryTime(LocalDateTime.now());
            }
            
            snackOrderRepository.save(order);
            
            result.put("status", "SUCCESS");
            result.put("message", "Delivery status updated to " + newStatus.getDescription());
            result.put("deliveryStatus", newStatus.toString());
            
        } catch (Exception e) {
            result.put("status", "ERROR");
            result.put("message", "Error updating status: " + e.getMessage());
        }
        return result;
    }

    // ✅ Get order tracking information
    @Transactional(readOnly = true)
    public Map<String, Object> getOrderTracking(Long orderId) {
        Map<String, Object> result = new HashMap<>();
        try {
            SnackOrder order = snackOrderRepository.findById(orderId)
                    .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));
            
            result.put("orderId", order.getId());
            result.put("userId", order.getUserId());
            result.put("bookingId", order.getBookingId());
            result.put("seatNumbers", order.getSeatNumbers());
            result.put("deliveryStatus", order.getDeliveryStatus().toString());
            result.put("deliveryStatusDescription", order.getDeliveryStatus().getDescription());
            
            if (order.getShow() != null) {
                result.put("showTime", order.getShow().getShowTime().toString());
                result.put("movieName", order.getShow().getMovie().getName());
                result.put("theatreName", order.getShow().getTheatre().getName());
            }
            
            if (order.getDeliveryPersonnel() != null) {
                result.put("deliveryPersonName", order.getDeliveryPersonnel().getName());
                result.put("deliveryPersonPhone", order.getDeliveryPersonnel().getPhoneNumber());
            }
            
            result.put("totalAmount", order.getTotalAmount());
            result.put("pointsUsed", order.getPointsUsed());
            result.put("moneyPaid", order.getMoneyPaid());
            result.put("orderTime", order.getOrderTime().toString());
            result.put("estimatedDeliveryTime", order.getEstimatedDeliveryTime() != null ? order.getEstimatedDeliveryTime().toString() : null);
            result.put("actualDeliveryTime", order.getActualDeliveryTime() != null ? order.getActualDeliveryTime().toString() : null);
            result.put("deliveryNotes", order.getDeliveryNotes());
            
            // Calculate items summary
            List<Map<String, Object>> items = new ArrayList<>();
            for (SnackOrderItem item : order.getItems()) {
                Map<String, Object> itemMap = new HashMap<>();
                itemMap.put("snackName", item.getSnack().getName());
                itemMap.put("quantity", item.getQuantity());
                itemMap.put("price", item.getSnack().getPrice());
                items.add(itemMap);
            }
            result.put("items", items);
            
        } catch (Exception e) {
            result.put("status", "ERROR");
            result.put("message", "Error fetching tracking info: " + e.getMessage());
        }
        return result;
    }
}
