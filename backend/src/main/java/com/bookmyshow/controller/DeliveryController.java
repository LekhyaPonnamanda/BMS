package com.bookmyshow.controller;

import com.bookmyshow.service.SnackOrderService;
import com.bookmyshow.repository.DeliveryPersonnelRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/delivery")
@CrossOrigin(origins = "http://localhost:3000")
public class DeliveryController {

    @Autowired
    private SnackOrderService snackOrderService;
    
    @Autowired
    private DeliveryPersonnelRepository deliveryPersonnelRepository;

    /**
     * Assign delivery personnel to a snack order
     */
    @PostMapping("/assign/{orderId}")
    public ResponseEntity<Map<String, Object>> assignDelivery(@PathVariable Long orderId) {
        try {
            Map<String, Object> result = snackOrderService.assignDeliveryPersonnel(orderId);
            if ("SUCCESS".equals(result.get("status"))) {
                return ResponseEntity.ok(result);
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(result);
            }
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("status", "ERROR");
            error.put("message", "Error assigning delivery: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Update delivery status for an order
     * Status values: PENDING, ASSIGNED, IN_TRANSIT, DELIVERED, CANCELLED, FAILED
     */
    @PutMapping("/status/{orderId}")
    public ResponseEntity<Map<String, Object>> updateDeliveryStatus(
            @PathVariable Long orderId,
            @RequestParam String status) {
        try {
            Map<String, Object> result = snackOrderService.updateDeliveryStatus(orderId, status);
            if ("SUCCESS".equals(result.get("status"))) {
                return ResponseEntity.ok(result);
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(result);
            }
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("status", "ERROR");
            error.put("message", "Error updating status: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Get real-time tracking information for an order
     */
    @GetMapping("/track/{orderId}")
    public ResponseEntity<Map<String, Object>> trackOrder(@PathVariable Long orderId) {
        try {
            Map<String, Object> result = snackOrderService.getOrderTracking(orderId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("status", "ERROR");
            error.put("message", "Error tracking order: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Get seat numbers for a booking
     */
    @GetMapping("/seats/{bookingId}")
    public ResponseEntity<Map<String, Object>> getSeatNumbers(@PathVariable Long bookingId) {
        try {
            String seatNumbers = snackOrderService.getSeatNumbersForBooking(bookingId);
            Map<String, Object> result = new HashMap<>();
            result.put("bookingId", bookingId);
            result.put("seatNumbers", seatNumbers);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("status", "ERROR");
            error.put("message", "Error fetching seat numbers: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Get available delivery personnel count for a theatre
     */
    @GetMapping("/available/{theatreId}")
    public ResponseEntity<Map<String, Object>> getAvailablePersonnel(@PathVariable Long theatreId) {
        try {
            long count = deliveryPersonnelRepository.findByTheatreIdAndIsActiveTrue(theatreId).size();
            Map<String, Object> result = new HashMap<>();
            result.put("theatreId", theatreId);
            result.put("availablePersonnel", count);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("status", "ERROR");
            error.put("message", "Error fetching available personnel: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
}
