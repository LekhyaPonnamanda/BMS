package com.bookmyshow.controller;

import com.bookmyshow.entity.DeliveryPersonnel;
import com.bookmyshow.entity.Theatre;
import com.bookmyshow.repository.DeliveryPersonnelRepository;
import com.bookmyshow.repository.TheatreRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/admin/delivery")
@CrossOrigin(origins = "http://localhost:3000")
public class AdminDeliveryController {

    @Autowired
    private DeliveryPersonnelRepository deliveryPersonnelRepository;

    @Autowired
    private TheatreRepository theatreRepository;

    /**
     * Get all delivery personnel for a theatre
     */
    @GetMapping("/personnel/{theatreId}")
    public ResponseEntity<List<DeliveryPersonnel>> getTheatrePersonnel(@PathVariable Long theatreId) {
        try {
            List<DeliveryPersonnel> personnel = deliveryPersonnelRepository.findByTheatreIdAndIsActiveTrue(theatreId);
            return ResponseEntity.ok(personnel);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Add new delivery personnel
     */
    @PostMapping("/personnel/add")
    public ResponseEntity<Map<String, Object>> addDeliveryPersonnel(
            @RequestBody Map<String, Object> request) {
        try {
            String name = (String) request.get("name");
            String phoneNumber = (String) request.get("phoneNumber");
            Long theatreId = Long.parseLong(request.get("theatreId").toString());

            // Validate input
            if (name == null || name.trim().isEmpty()) {
                Map<String, Object> error = new HashMap<>();
                error.put("status", "ERROR");
                error.put("message", "Name is required");
                return ResponseEntity.badRequest().body(error);
            }

            if (phoneNumber == null || !phoneNumber.matches("^[0-9]{10}$")) {
                Map<String, Object> error = new HashMap<>();
                error.put("status", "ERROR");
                error.put("message", "Valid 10-digit phone number required");
                return ResponseEntity.badRequest().body(error);
            }

            // Get theatre
            Theatre theatre = theatreRepository.findById(theatreId)
                    .orElseThrow(() -> new IllegalArgumentException("Theatre not found"));

            // Create and save personnel
            DeliveryPersonnel personnel = new DeliveryPersonnel(name, phoneNumber, theatre);
            DeliveryPersonnel saved = deliveryPersonnelRepository.save(personnel);

            Map<String, Object> result = new HashMap<>();
            result.put("status", "SUCCESS");
            result.put("message", "Delivery personnel added successfully");
            result.put("id", saved.getId());
            result.put("name", saved.getName());

            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("status", "ERROR");
            error.put("message", "Error adding personnel: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Update delivery personnel status
     */
    @PutMapping("/personnel/{id}/status")
    public ResponseEntity<Map<String, Object>> updatePersonnelStatus(
            @PathVariable Long id,
            @RequestParam Boolean isActive) {
        try {
            DeliveryPersonnel personnel = deliveryPersonnelRepository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("Personnel not found"));

            personnel.setIsActive(isActive);
            deliveryPersonnelRepository.save(personnel);

            Map<String, Object> result = new HashMap<>();
            result.put("status", "SUCCESS");
            result.put("message", isActive ? "Personnel activated" : "Personnel deactivated");

            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("status", "ERROR");
            error.put("message", "Error updating status: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Delete delivery personnel
     */
    @DeleteMapping("/personnel/{id}")
    public ResponseEntity<Map<String, Object>> deletePersonnel(@PathVariable Long id) {
        try {
            deliveryPersonnelRepository.deleteById(id);

            Map<String, Object> result = new HashMap<>();
            result.put("status", "SUCCESS");
            result.put("message", "Delivery personnel deleted");

            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("status", "ERROR");
            error.put("message", "Error deleting personnel: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Get personnel details
     */
    @GetMapping("/personnel/{id}/details")
    public ResponseEntity<Map<String, Object>> getPersonnelDetails(@PathVariable Long id) {
        try {
            DeliveryPersonnel personnel = deliveryPersonnelRepository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("Personnel not found"));

            Map<String, Object> result = new HashMap<>();
            result.put("id", personnel.getId());
            result.put("name", personnel.getName());
            result.put("phoneNumber", personnel.getPhoneNumber());
            result.put("theatreId", personnel.getTheatre().getId());
            result.put("theatreName", personnel.getTheatre().getName());
            result.put("isActive", personnel.getIsActive());
            result.put("createdAt", personnel.getCreatedAt());

            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("status", "ERROR");
            error.put("message", "Error fetching details: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Get all active personnel globally
     */
    @GetMapping("/personnel/list/all")
    public ResponseEntity<List<DeliveryPersonnel>> getAllActivePersonnel() {
        try {
            List<DeliveryPersonnel> personnel = deliveryPersonnelRepository.findByIsActiveTrue();
            return ResponseEntity.ok(personnel);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
